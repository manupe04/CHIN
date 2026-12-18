"""Power up pieces. Silhouette + colour encode the type:
- Ataque  -> crimped bottle cap (chapita), red painted tin, cream field, ink relief emblem.
- Defensa -> heater-shield enamel badge, brass body and rim, blue enamel field, brass relief emblem, rivets.
- Ventaja -> diamond hotel key fob (llavero), brass body and rim, mustard enamel field, ink relief emblem, key ring.
"""
import bpy, bmesh, math
from mathutils import Vector

POWERS = [
    ("estocada", "ataque"), ("cerrojo", "ataque"), ("niebla", "ataque"), ("espejismo", "ataque"), ("barajar", "ataque"),
    ("escudo", "defensa"),
    ("ojo", "ventaja"), ("servicio", "ventaja"),
]


def pu_materials():
    M = {}
    M["tin_red"] = bpy.data.materials.get("PU_Tin_Red") or mat_painted_tin("PU_Tin_Red", "#c4301f")
    M["tin"] = bpy.data.materials.get("PU_Tin_Bare") or mat_worn_metal("PU_Tin_Bare", color="#bdb8ad", rough=0.25, grime=0.4, scale=10)
    M["brass"] = bpy.data.materials.get("PU_Brass") or mat_worn_metal("PU_Brass", color="#c08f35", rough=0.28, grime=0.55, scale=9)
    M["brass_pol"] = bpy.data.materials.get("PU_Brass_Polished") or mat_worn_metal("PU_Brass_Polished", color="#e0b04a", rough=0.16, grime=0.25, scale=14)
    M["cream"] = bpy.data.materials.get("PU_Enamel_Cream") or mat_enamel("PU_Enamel_Cream", "#efe3c4")
    M["blue"] = bpy.data.materials.get("PU_Enamel_Blue") or mat_enamel("PU_Enamel_Blue", "#1f5f8a")
    M["mustard"] = bpy.data.materials.get("PU_Enamel_Mustard") or mat_enamel("PU_Enamel_Mustard", "#e0a417")
    M["ink"] = bpy.data.materials.get("PU_Enamel_Ink") or mat_simple("PU_Enamel_Ink", "#1c1a17", rough=0.45, Coat_Weight=0.3, Coat_Roughness=0.35)  # satin, so no emblem mirrors the lights
    M["hole"] = bpy.data.materials.get("PU_Hole") or mat_simple("PU_Hole", "#050403", rough=0.9)
    return M


def offset_poly(pts, d):
    """Inward miter offset of a CCW polygon by d."""
    n = len(pts)
    out = []
    for i in range(n):
        p0, p1, p2 = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % n])
        e1 = (p1 - p0).normalized()
        e2 = (p2 - p1).normalized()
        n1 = Vector((-e1.y, e1.x))
        n2 = Vector((-e2.y, e2.x))
        m = (n1 + n2)
        if m.length < 1e-6:
            m = n1
        m.normalize()
        c = max(m.dot(n1), 0.35)
        q = p1 + m * (d / c)
        out.append((q.x, q.y))
    return out


def rounded_poly(corners, r, seg=6):
    """Polygon with filleted corners (corners CCW)."""
    pts = []
    n = len(corners)
    for i in range(n):
        p0, p1, p2 = Vector(corners[i - 1]), Vector(corners[i]), Vector(corners[(i + 1) % n])
        a = (p0 - p1).normalized()
        b = (p2 - p1).normalized()
        ang = a.angle(b)
        t = r / math.tan(ang / 2)
        s = p1 + a * t
        e = p1 + b * t
        bis = (a + b).normalized()
        ctr = p1 + bis * (r / math.sin(ang / 2))
        a0 = math.atan2(s.y - ctr.y, s.x - ctr.x)
        a1 = math.atan2(e.y - ctr.y, e.x - ctr.x)
        da = a1 - a0
        while da > math.pi:
            da -= 2 * math.pi
        while da < -math.pi:
            da += 2 * math.pi
        for k in range(seg + 1):
            aa = a0 + da * k / seg
            pts.append((ctr.x + r * math.cos(aa), ctr.y + r * math.sin(aa)))
    return pts


def slab(name, coll, pts, z0, z1, mat, bevel=0.0, seg=3, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z0)) for x, y in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=[e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    me.materials.append(mat)
    if bevel:
        md = o.modifiers.new("Bevel", "BEVEL")
        md.width = bevel
        md.segments = seg
        md.limit_method = "ANGLE"
    smooth(o, 40)
    if parent:
        o.parent = parent
    return o


def ring_slab(name, coll, outer, inner, z0, z1, mat, bevel=0.0, seg=3, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    n = len(outer)
    ob = [bm.verts.new((x, y, z0)) for x, y in outer]
    ib = [bm.verts.new((x, y, z0)) for x, y in inner]
    ot = [bm.verts.new((x, y, z1)) for x, y in outer]
    it = [bm.verts.new((x, y, z1)) for x, y in inner]
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ot[i], ot[j], it[j], it[i]))
        bm.faces.new((ob[j], ob[i], ib[i], ib[j]))
        bm.faces.new((ob[i], ob[j], ot[j], ot[i]))
        bm.faces.new((ib[j], ib[i], it[i], it[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    me.materials.append(mat)
    if bevel:
        md = o.modifiers.new("Bevel", "BEVEL")
        md.width = bevel
        md.segments = seg
        md.limit_method = "ANGLE"
    smooth(o, 40)
    if parent:
        o.parent = parent
    return o


def emblem(key, coll, size, z, depth, mat, parent, name):
    """Relief emblem from the game's icon: extruded + bevelled curve converted to a mesh.
    ojo and niebla use simplified bold shapes so they still read at table size."""
    if key in SIMPLE_EMBLEMS:
        return simple_emblem(key, coll, size, z, depth, mat, parent, name)
    o = import_icon(key, coll, size, 0, 0, 0, mat, name=name)
    s = o.scale.x
    cu = o.data
    cu.extrude = depth / 2 / s
    cu.bevel_depth = min(depth * 0.35, 0.006) / s
    cu.bevel_resolution = 2
    cu.resolution_u = 4
    cu.fill_mode = "BOTH"
    o.location.z = z + depth / 2
    bpy.context.view_layer.update()
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
        bpy.ops.object.convert(target="MESH")
    o = bpy.data.objects[name]
    mw = o.matrix_world.copy()
    o.parent = parent
    o.matrix_parent_inverse = parent.matrix_world.inverted() if parent else o.matrix_parent_inverse
    o.matrix_world = mw
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def build_cap(coll, key, M):
    root = bpy.data.objects.new("PU_" + key, None)
    coll.objects.link(root)
    root.empty_display_size = 0.4
    N = 21 * 8
    prof = [(0.0, 0.168), (0.2, 0.166), (0.3, 0.16), (0.335, 0.152), (0.352, 0.136), (0.362, 0.11), (0.385, 0.05), (0.405, 0.012), (0.41, 0.0), (0.37, 0.0), (0.0, 0.01)]
    flute = [0, 0, 0, 0, 0.15, 0.55, 0.85, 1.0, 1.0, 1.0, 0]
    me = bpy.data.meshes.new("PU_Cap_Body")
    bm = bmesh.new()
    rings = []
    for (r, z), fl in zip(prof, flute):
        ring = []
        for i in range(N):
            a = 2 * math.pi * i / N
            rr = r + 0.022 * fl * math.cos(21 * a) if r > 0 else 0
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(N):
            j = (i + 1) % N
            bm.faces.new((rings[k][i], rings[k + 1][i], rings[k + 1][j], rings[k][j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    body = bpy.data.objects.new("PU_" + key + "_Cap", me)
    coll.objects.link(body)
    me.materials.append(M["tin_red"])
    for p in me.polygons:
        p.use_smooth = True
    body.parent = root
    circ = lambda r, n=96: [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    # embossed tin ring + cream enamel medallion
    ring_slab("PU_" + key + "_Ring", coll, circ(0.305), circ(0.27), 0.16, 0.182, M["tin"], bevel=0.008, seg=2, parent=root)
    slab("PU_" + key + "_Field", coll, circ(0.272), 0.16, 0.172, M["cream"], bevel=0.004, seg=2, parent=root)
    emblem(key, coll, 0.37, 0.172, 0.03, M["ink"], root, "PU_" + key + "_Emblem")
    return root


def shield_outline():
    pts = []
    for k in range(13):  # top edge with a soft central dip, right to left
        t = k / 12
        x = 0.39 - 0.78 * t
        y = 0.43 - 0.05 * math.sin(math.pi * t)
        pts.append((x, y))
    for k in range(1, 17):  # left flank down to the point
        t = k / 16
        p0, p1, p2 = Vector((-0.39, 0.43)), Vector((-0.40, -0.18)), Vector((0.0, -0.5))
        q = (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t * t * p2
        pts.append((q.x, q.y))
    right = [(-x, y) for x, y in reversed(pts[13:-1])]
    pts = pts + right
    # make CCW
    area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    if area < 0:
        pts.reverse()
    return pts


def build_shield(coll, key, M):
    root = bpy.data.objects.new("PU_" + key, None)
    coll.objects.link(root)
    root.empty_display_size = 0.4
    out = shield_outline()
    rim_in = offset_poly(out, 0.065)
    slab("PU_" + key + "_Body", coll, out, 0.0, 0.1, M["brass"], bevel=0.02, seg=3, parent=root)
    ring_slab("PU_" + key + "_Rim", coll, offset_poly(out, 0.004), rim_in, 0.1, 0.15, M["brass_pol"], bevel=0.014, seg=3, parent=root)
    slab("PU_" + key + "_Field", coll, offset_poly(out, 0.06), 0.1, 0.122, M["blue"], bevel=0.004, seg=2, parent=root)
    emblem(key, coll, 0.42, 0.122, 0.035, M["brass_pol"], root, "PU_" + key + "_Emblem")
    # rivets on the rim
    for (x, y) in ((-0.33, 0.37), (0.33, 0.37), (0.0, -0.405)):
        rv = lathe("PU_" + key + "_Rivet", coll, [(0.0, 0.0), (0.03, 0.0), (0.03, 0.006), (0.022, 0.018), (0.0, 0.022)], 16, M["brass_pol"])
        rv.location = (x, y, 0.148)
        rv.parent = root
    return root


def build_fob(coll, key, M):
    root = bpy.data.objects.new("PU_" + key, None)
    coll.objects.link(root)
    root.empty_display_size = 0.4
    out = rounded_poly([(0.0, -0.58), (0.34, 0.0), (0.0, 0.58), (-0.34, 0.0)], 0.06, 6)
    slab("PU_" + key + "_Body", coll, out, 0.0, 0.09, M["brass"], bevel=0.018, seg=3, parent=root)
    ring_slab("PU_" + key + "_Rim", coll, offset_poly(out, 0.004), offset_poly(out, 0.06), 0.09, 0.135, M["brass_pol"], bevel=0.012, seg=3, parent=root)
    slab("PU_" + key + "_Field", coll, offset_poly(out, 0.055), 0.09, 0.11, M["mustard"], bevel=0.004, seg=2, parent=root)
    emblem(key, coll, 0.32, 0.11, 0.032, M["ink"], root, "PU_" + key + "_Emblem")
    # eyelet near the top tip with a dark hole, and a split key ring through it
    ey = lathe("PU_" + key + "_Eyelet", coll, [(0.03, 0.135), (0.058, 0.135), (0.062, 0.15), (0.05, 0.158), (0.03, 0.158)], 24, M["brass_pol"])
    ey.location = (0, 0.4, 0)
    ey.parent = root
    hole = slab("PU_" + key + "_Hole", coll, [(0.032 * math.cos(a), 0.032 * math.sin(a)) for a in [2 * math.pi * i / 20 for i in range(20)]], 0.11, 0.152, M["hole"], parent=root)
    hole.location = (0, 0.4, 0)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.018, major_segments=40, minor_segments=10)
    ring = bpy.context.active_object
    ring.name = "PU_" + key + "_KeyRing"
    link(ring, coll)
    ring.data.materials.append(M["tin"])
    ring.location = (0.0, 0.55, 0.02)
    ring.rotation_euler = (0, math.radians(-8), 0)
    ring.parent = root
    for p in ring.data.polygons:
        p.use_smooth = True
    return root


def _capsule_wave(x0, x1, yc, amp, thick, n=24):
    """Thick wavy bar with rounded ends (CCW)."""
    top, bot = [], []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        y = yc + amp * math.sin((x - x0) / (x1 - x0) * 2 * math.pi)
        top.append((x, y + thick / 2))
        bot.append((x, y - thick / 2))
    r = thick / 2
    yl = yc
    yr = yc + amp * math.sin(2 * math.pi)
    capr = [(x1 + r * math.cos(a), yr + r * math.sin(a)) for a in [-math.pi / 2 + math.pi * k / 8 for k in range(1, 8)]]
    capl = [(x0 + r * math.cos(a), yl + r * math.sin(a)) for a in [math.pi / 2 + math.pi * k / 8 for k in range(1, 8)]]
    return bot + capr + list(reversed(top)) + capl


def _almond(hw, hh, n=24):
    up = [(hw * math.cos(math.pi * i / n), hh * math.sin(math.pi * i / n) ** 0.8) for i in range(n)]
    dn = [(-hw * math.cos(math.pi * i / n), -hh * math.sin(math.pi * i / n) ** 0.8) for i in range(n)]
    return up + dn


# Niebla cloud, in emblem units (0.37 = full emblem size). Lobes are circles (cx, cy, r), the base is a
# rounded box (x0, x1, y0, y1, r); they are merged with a smooth union so the valleys between lobes stay soft.
CLOUD_LOBES = [(-0.105, -0.005, 0.062), (-0.02, 0.058, 0.09), (0.085, 0.035, 0.072)]
CLOUD_BASE = (-0.175, 0.165, -0.07, -0.005, 0.0325)
CLOUD_MIST = [(-0.135, 0.075, -0.122), (-0.055, 0.135, -0.18)]
CLOUD_MIST_T = 0.04
CLOUD_SHIFT = 0.025  # moves the whole group up so cloud + mist sit centred on the field


def _cloud_sdf(x, y, k=0.014):
    def smin(a, b):
        h = max(k - abs(a - b), 0.0) / k
        return min(a, b) - h * h * k * 0.25
    x0, x1, y0, y1, r = CLOUD_BASE
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    qx, qy = abs(x - cx) - ((x1 - x0) / 2 - r), abs(y - cy) - ((y1 - y0) / 2 - r)
    d = math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r
    for lx, ly, lr in CLOUD_LOBES:
        d = smin(d, math.hypot(x - lx, y - ly) - lr)
    return d


def _cloud_pts(n=192):
    """Outer contour of the cloud by marching rays inward from outside (the shape is star-shaped from its core)."""
    ox, oy = 0.005, -0.01
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        dx, dy = math.cos(a), math.sin(a)
        t = 0.4
        while t > 0 and _cloud_sdf(ox + dx * t, oy + dy * t) > 0:
            t -= 0.004
        lo, hi = t, t + 0.004
        for _ in range(24):
            mid = (lo + hi) / 2
            if _cloud_sdf(ox + dx * mid, oy + dy * mid) > 0:
                hi = mid
            else:
                lo = mid
        pts.append((ox + dx * lo, oy + dy * lo + CLOUD_SHIFT))
    return pts


def simple_emblem(key, coll, size, z, depth, mat, parent, name):
    s = size / 0.37
    parts = []
    circ = lambda r, n=40: [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    if key == "ojo":
        outer = [(x * s, y * s) for x, y in _almond(0.19, 0.115)]
        inner = [(x * s, y * s) for x, y in _almond(0.145, 0.072)]
        parts.append(ring_slab(name + "_a", coll, outer, inner, z, z + depth, mat, bevel=0.006, seg=2))
        parts.append(ring_slab(name + "_b", coll, [(x * s, y * s) for x, y in circ(0.07)], [(x * s, y * s) for x, y in circ(0.03)], z, z + depth, mat, bevel=0.006, seg=2))
        for ang in (-30, 0, 30):  # lashes
            a = math.radians(90 + ang)
            cx, cy = 0.155 * math.cos(a) * s, (0.115 + 0.05 * math.cos(math.radians(ang))) * s * 1.0
            w, h = 0.018 * s, 0.05 * s
            ca, sa = math.cos(a - math.pi / 2), math.sin(a - math.pi / 2)
            pts = [(cx + ca * dx - sa * dy, cy + sa * dx + ca * dy) for dx, dy in ((-w, -h), (w, -h), (w, h), (-w, h))]
            parts.append(slab(name + "_l", coll, pts, z, z + depth, mat, bevel=0.005, seg=2))
    else:  # niebla: a soft round-lobed cloud on a flat base, with two short mist lines under it
        parts.append(slab(name + "_cloud", coll, [(x * s, y * s) for x, y in _cloud_pts()], z, z + depth, mat, bevel=0.007, seg=3))
        for i, (x0, x1, yc) in enumerate(CLOUD_MIST):
            pts = [(x * s, y * s) for x, y in _capsule_wave(x0, x1, yc + CLOUD_SHIFT, 0.0, CLOUD_MIST_T)]
            parts.append(slab(name + f"_mist{i}", coll, pts, z, z + depth, mat, bevel=0.006, seg=3))
    with bpy.context.temp_override(active_object=parts[0], object=parts[0], selected_objects=parts, selected_editable_objects=parts):
        bpy.ops.object.join()
    o = parts[0]
    o.name = name
    o.data.name = name
    o.parent = parent
    return o


SIMPLE_EMBLEMS = {"ojo", "niebla"}


BUILDERS = {"ataque": build_cap, "defensa": build_shield, "ventaja": build_fob}


def copy_tree(root, coll, new_name):
    """Linked duplicate of a power-up hierarchy (meshes are shared)."""
    mapping = {}

    def dup(o, parent):
        c = o.copy()
        c.name = new_name if o is root else o.name.replace(root.name, new_name, 1)
        coll.objects.link(c)
        c.parent = parent
        mapping[o] = c
        for ch in o.children:
            dup(ch, c)
        return c

    return dup(root, None)


def build_powerups():
    PU = get_coll("PowerUps")
    for o in list(PU.all_objects):
        bpy.data.objects.remove(o, do_unlink=True)
    M = pu_materials()
    show = get_coll("PowerUps_Showcase", PU)
    masters = {}
    for key, kind in POWERS:
        r = BUILDERS[kind](show, key, M)
        r["power_kind"] = kind
        masters[key] = r
    # showcase: a dark wooden board off-set, the 8 pieces in two rows (ataque front, defensa/ventaja back)
    SX, SY = 40.0, 0.0
    board = box("Showcase_Board", show, (30.0, 20.0, 0.3), (SX, SY + 6.0, -0.15), mat_felt("Felt_Showcase"), bevel=0.05)
    order_front = ["estocada", "cerrojo", "niebla", "espejismo", "barajar"]
    order_back = ["escudo", "ojo", "servicio"]
    for i, k in enumerate(order_front):
        masters[k].location = (SX - 2.4 + i * 1.2, SY - 0.7, 0)
        masters[k].rotation_euler.z = math.radians(-6 + 3 * i)
    for i, k in enumerate(order_back):
        masters[k].location = (SX - 1.3 + i * 1.3, SY + 0.75, 0)
    # on the table: three each, as dealt at the start of the Partida
    table = get_coll("PowerUps_Table", PU)
    near = [("estocada", -5.55, -2.95, 10), ("escudo", -4.55, -3.05, -4), ("ojo", -3.55, -2.95, 0)]
    far = [("cerrojo", 5.55, 3.15, 190), ("niebla", 4.55, 3.25, 176), ("servicio", 3.55, 3.15, 180)]
    placed = {}
    for side, items in (("Near", near), ("Far", far)):
        for key, x, y, rz in items:
            o = copy_tree(masters[key], table, f"PU_{side}_{key}")
            o.location = (x, y, 0.0265)
            o.rotation_euler = (0, 0, math.radians(rz))
            o["power_kind"] = dict(POWERS)[key]
            placed[f"{side}_{key}"] = o
    return masters, placed


def showcase_rig():
    L = get_coll("Lighting")
    for n in ("Showcase_Key", "Showcase_Rim", "Showcase_Top"):
        o = bpy.data.objects.get(n)
        if o:
            bpy.data.objects.remove(o)
    SX = 40.0
    def area(name, energy, size, color, loc, target):
        d = bpy.data.lights.get(name) or bpy.data.lights.new(name, "AREA")
        d.energy, d.size, d.color = energy, size, color
        o = bpy.data.objects.new(name, d)
        L.objects.link(o)
        o.location = loc
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return o
    area("Showcase_Key", 600, 4, (1, 0.85, 0.68), (SX - 2.5, -4.0, 6.0), (SX, 0, 0))
    area("Showcase_Rim", 450, 3, (0.65, 0.78, 1), (SX + 4.0, 4.5, 3.0), (SX, 0, 0))
    area("Showcase_Top", 250, 6, (1, 0.9, 0.75), (SX, 0.0, 8.0), (SX, 0, 0))
    cd = bpy.data.cameras.get("Cam_Showcase") or bpy.data.cameras.new("Cam_Showcase")
    cd.lens = 44
    c = bpy.data.objects.get("Cam_Showcase") or bpy.data.objects.new("Cam_Showcase", cd)
    if c.name not in L.objects:
        L.objects.link(c)
    c.location = (SX, -6.2, 5.0)
    tgt = Vector((SX, -0.15, 0))
    c.rotation_euler = (tgt - c.location).to_track_quat("-Z", "Y").to_euler()
    cd.dof.use_dof = True
    cd.dof.focus_distance = (tgt - c.location).length
    cd.dof.aperture_fstop = 8.0
    return c
