"""Table, Tapete, props, tavern background, lights and cameras."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix

random.seed(7)
S = bpy.context.scene


def clear_coll(coll):
    for o in list(coll.all_objects):
        bpy.data.objects.remove(o, do_unlink=True)


def box(name, coll, size, loc, mat=None, bevel=0.0, seg=3, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    if mat:
        me.materials.append(mat)
    if bevel:
        md = o.modifiers.new("Bevel", "BEVEL")
        md.width = bevel
        md.segments = seg
        md.limit_method = "ANGLE"
        md.harden_normals = False
    smooth(o)
    return o


def smooth(o, angle=35):
    me = o.data
    if hasattr(me, "polygons"):
        for p in me.polygons:
            p.use_smooth = True
    try:
        md = o.modifiers.new("Smooth", "NODES")
        o.modifiers.remove(md)
    except Exception:
        pass
    try:
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    except Exception:
        pass


def lathe(name, coll, profile, seg=48, mat=None, loc=(0, 0, 0)):
    """profile: list of (r, z) from bottom to top. Builds a closed surface of revolution."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ring.append(bm.verts.new((max(r, 0.0) * math.cos(a), max(r, 0.0) * math.sin(a), z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    if profile[0][0] > 0:
        bm.faces.new(list(reversed(rings[0])))
    if profile[-1][0] > 0:
        bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    o.location = loc
    if mat:
        me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return o


def build_table():
    T = get_coll("Table")
    clear_coll(T)
    wood = mat_wood("Wood_TableTop")
    wood_dark = mat_wood("Wood_Dark", dark="#120905", light="#3a2414", scale=1.5)
    W, D, H = 19.0, 13.0, 0.5
    n = 5
    pw = D / n
    for i in range(n):
        y = -D / 2 + pw * (i + 0.5)
        p = box(f"TablePlank_{i}", T, (W, pw - 0.025, H), (0, y, -H / 2), wood, bevel=0.035)
        p.rotation_euler.z = random.uniform(-0.001, 0.001)
    # apron and legs
    for sy in (-1, 1):
        box(f"TableApron_{'N' if sy > 0 else 'S'}", T, (W - 1.0, 0.25, 0.9), (0, sy * (D / 2 - 0.4), -H - 0.45), wood_dark, bevel=0.03)
    for sx in (-1, 1):
        box(f"TableApron_{'E' if sx > 0 else 'W'}", T, (0.25, D - 1.0, 0.9), (sx * (W / 2 - 0.4), 0, -H - 0.45), wood_dark, bevel=0.03)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box("TableLeg", T, (0.7, 0.7, 10.5), (sx * (W / 2 - 0.8), sy * (D / 2 - 0.8), -H - 5.25), wood_dark, bevel=0.05)
    # breadboard edge strips along the short sides, a classic bodegon table detail
    for sx in (-1, 1):
        box(f"TableEndCap_{'E' if sx > 0 else 'W'}", T, (0.5, D + 0.06, H + 0.02), (sx * (W / 2 + 0.24), 0, -H / 2), wood_dark, bevel=0.04)
    # Tapete: felt with stitched cream border
    felt = mat_felt()
    fw, fh = 12.6, 8.6
    pts = rrect_pts(fw, fh, 0.55, 10)
    me = bpy.data.meshes.new("Tapete")
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, 0)) for x, y in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    top = [e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, 0, 0.025), verts=top)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    tap = bpy.data.objects.new("Tapete", me)
    T.objects.link(tap)
    tap.location = (0, 0.15, 0.0005)
    me.materials.append(felt)
    md = tap.modifiers.new("Bevel", "BEVEL")
    md.width = 0.012
    md.segments = 2
    smooth(tap, 40)
    # stitching: short thread dashes along an inset rounded rect
    thread = mat_simple("Thread_Cream", "#efe3c4", rough=0.8, Sheen_Weight=0.5)
    path = rrect_pts(fw - 0.62, fh - 0.62, 0.32, 24)
    path.append(path[0])
    seg_len = [(Vector(path[i + 1]) - Vector(path[i])).length for i in range(len(path) - 1)]
    total = sum(seg_len)
    dash, gap = 0.12, 0.075
    me = bpy.data.meshes.new("TapeteStitch")
    bm = bmesh.new()

    def point_at(d):
        for i, L in enumerate(seg_len):
            if d <= L:
                a, b = Vector(path[i]), Vector(path[i + 1])
                return a.lerp(b, d / L if L else 0), (b - a).normalized()
            d -= L
        return Vector(path[-1]), Vector((1, 0))

    d = 0.0
    while d + dash < total:
        p0, t0 = point_at(d + dash / 2)
        nrm = Vector((-t0.y, t0.x))
        hw, hl, hz = 0.012, dash / 2, 0.006
        corners = []
        for zz in (0.0, hz):
            for sa, sb in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                q = p0 + t0 * (sa * hl) + nrm * (sb * hw)
                corners.append(bm.verts.new((q.x, q.y, zz)))
        b0, t_ = corners[:4], corners[4:]
        bm.faces.new(t_)
        for i in range(4):
            j = (i + 1) % 4
            bm.faces.new((b0[i], b0[j], t_[j], t_[i]))
        d += dash + gap
    bm.to_mesh(me)
    bm.free()
    st = bpy.data.objects.new("TapeteStitch", me)
    T.objects.link(st)
    st.location = (0, 0.15, 0.0255)
    me.materials.append(thread)
    return T


def build_props():
    P = get_coll("Props")
    clear_coll(P)
    # --- Soda siphon (sifon): fluted tinted glass body + chrome head ---
    glass = mat_simple("Glass_Siphon", "#3f86a8", rough=0.05, Transmission_Weight=0.75, IOR=1.5, Coat_Weight=0.5)
    chrome = mat_worn_metal("Metal_Chrome", color="#c9c6c0", rough=0.12, grime=0.35, scale=4)
    body_prof = [(0.0, 0.0), (0.44, 0.0), (0.5, 0.06), (0.52, 0.2), (0.52, 1.7), (0.5, 1.82), (0.42, 1.92), (0.3, 1.98), (0.0, 1.98)]
    sif = bpy.data.objects.new("Siphon", None)
    P.objects.link(sif)
    sif.location = (-7.3, 4.6, 0)
    body = lathe("Siphon_Glass", P, body_prof, 64, glass)
    body.parent = sif
    # flutes via displace-like vertex shaping
    for v in body.data.vertices:
        if 0.15 < v.co.z < 1.75:
            a = math.atan2(v.co.y, v.co.x)
            k = 1 + 0.035 * math.cos(16 * a)
            v.co.x *= k
            v.co.y *= k
    water = lathe("Siphon_Soda", P, [(0, 0.03), (0.47, 0.03), (0.47, 1.25), (0, 1.25)], 48, mat_glass("Glass_Soda", tint="#e3f2ee", rough=0.0))
    water.parent = sif
    head_prof = [(0.0, 1.96), (0.34, 1.96), (0.36, 2.04), (0.3, 2.12), (0.24, 2.5), (0.27, 2.58), (0.2, 2.68), (0.0, 2.7)]
    head = lathe("Siphon_Head", P, head_prof, 48, chrome)
    head.parent = sif
    spout = box("Siphon_Spout", P, (0.62, 0.11, 0.11), (0.34, 0, 2.42), chrome, bevel=0.04, rot=(0, math.radians(-12), 0))
    spout.parent = sif
    lever = box("Siphon_Lever", P, (0.5, 0.08, 0.04), (-0.12, 0, 2.78), chrome, bevel=0.015, rot=(0, math.radians(18), 0))
    lever.parent = sif
    tube = lathe("Siphon_Tube", P, [(0.025, 0.08), (0.025, 2.0)], 12, glass)
    tube.parent = sif
    sif.rotation_euler.z = math.radians(-35)
    # --- Vermouth glass: short tumbler with dark red vermut, ice and a lemon peel ---
    vg = bpy.data.objects.new("VermouthGlass", None)
    P.objects.link(vg)
    vg.location = (-5.9, 5.2, 0)
    tumbler_out = [(0.0, 0.0), (0.33, 0.0), (0.36, 0.03), (0.38, 0.12), (0.43, 0.95), (0.44, 0.98)]
    tumbler_in = [(0.4, 0.98), (0.39, 0.95), (0.34, 0.2), (0.0, 0.18)]
    tum = lathe("VermouthGlass_Glass", P, tumbler_out + tumbler_in, 64, mat_alpha_glass("Glass_Clear", "#f4f6f2", alpha=0.14))
    tum.parent = vg
    liq = lathe("VermouthGlass_Vermut", P, [(0.0, 0.19), (0.335, 0.19), (0.375, 0.66), (0.0, 0.66)], 48,
                mat_alpha_glass("Liquid_Vermut", "#a3300c", alpha=0.85, rough=0.03, emission="#8a2508", strength=0.35))
    liq.parent = vg
    ice_m = mat_alpha_glass("Ice", "#eef6f8", alpha=0.45, rough=0.12)
    for i, (x, y, z, r) in enumerate([(0.1, 0.05, 0.62, 12), (-0.12, -0.04, 0.6, -20), (0.0, -0.13, 0.66, 33)]):
        c = box(f"VermouthGlass_Ice{i}", P, (0.2, 0.2, 0.18), (x, y, z), ice_m, bevel=0.04, rot=(math.radians(r), math.radians(r / 2), math.radians(r * 2)))
        c.parent = vg
    peel = box("VermouthGlass_Peel", P, (0.08, 0.55, 0.03), (0.22, 0.0, 0.72), mat_simple("Lemon_Peel", "#f0bf1c", rough=0.45), bevel=0.012, rot=(0.25, 1.05, 0.3))
    peel.parent = vg
    # --- Checkered cloth draped over the far-left corner ---
    cloth_m = new_mat("Cloth_Gingham")
    b = NB(cloth_m)
    uv = b.n("ShaderNodeTexCoord")
    chk = b.n("ShaderNodeTexChecker", Vector=uv.outputs["UV"], Scale=9.0, Color1=hexc("#b8281d"), Color2=hexc("#efe6d2"))
    weave = b.n("ShaderNodeTexWave", Vector=uv.outputs["UV"], Scale=260.0, Distortion=0.0)
    col = b.mix(0.15, chk.outputs["Color"], b.ramp(weave.outputs["Fac"], [(0, (0.6, 0.6, 0.6, 1)), (1, (1, 1, 1, 1))]), "MULTIPLY")
    b.bsdf(Base_Color=col, Roughness=0.9, Sheen_Weight=0.5)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=60, y_subdivisions=60, size=1.0)
    cl = bpy.context.active_object
    cl.name = "CheckeredCloth"
    link(cl, P)
    cl.data.materials.append(cloth_m)
    # Lay a 4.2 x 4.2 cloth diagonally over the corner at (-9.5, 6.5), letting the overhang fall
    EX, EY = -10.0, 6.53
    corner = Vector((EX, EY))
    rot = math.radians(45)
    for v in cl.data.vertices:
        u, w = v.co.x * 4.2, v.co.y * 4.2
        x = u * math.cos(rot) - w * math.sin(rot)
        y = u * math.sin(rot) + w * math.cos(rot)
        p = Vector((x, y)) + corner + Vector((1.25, -1.25))
        z = 0.024 + 0.025 * max(0.0, math.sin(u * 3.1) * math.sin(w * 2.3))
        over_x = max(0.0, EX - p.x)
        over_y = max(0.0, p.y - EY)
        over = max(over_x, over_y)
        if over > 0:
            # fold over the edge: round over, then hang straight down with soft ripples
            r0 = 0.08
            if over_x >= over_y:
                p.x = EX - min(over, r0) - 0.01 + 0.03 * math.sin(p.y * 5.0) * min(1.0, over)
            else:
                p.y = EY + min(over, r0) + 0.01 + 0.03 * math.sin(p.x * 5.0) * min(1.0, over)
            z = 0.024 - max(0.0, over - r0 * 0.5)
        v.co = (p.x, p.y, z)
    cl.data.update()
    sol = cl.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.012
    sol.offset = 1
    sub = cl.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 0  # viewport light; render keeps 1
    sub.render_levels = 1
    for p in cl.data.polygons:
        p.use_smooth = True
    # --- CHIN button between the Montones ---
    build_chin_button(P)
    # --- Ashtray with a stubbed cigarette, far right ---
    ash = lathe("Ashtray", P, [(0, 0), (0.55, 0), (0.62, 0.05), (0.64, 0.16), (0.56, 0.18), (0.5, 0.06), (0, 0.05)], 48,
                mat_simple("Glass_Ashtray", "#7a5d2b", rough=0.08, Transmission_Weight=0.7, IOR=1.5))
    ash.location = (7.6, 5.1, 0)
    cig = box("Ashtray_Cigarette", P, (0.42, 0.05, 0.05), (7.48, 5.12, 0.13), mat_simple("Cigarette_Paper", "#ece4d4", rough=0.8), bevel=0.02, rot=(0, -0.15, 0.6))
    return P


# --- CHIN button -----------------------------------------------------------------------------------------
# After the button in mockups/bodegon.html: a yellow enamel hexagon with a black border, a red inner filete
# line and CHIN in cream letters outlined in black, framed by green fileteado scrolls ending in blue beads.
# In 3D it is a pressable enamel key sitting in a brass collar on a black lacquered fileteado board with a brass
# rim. Coordinates below are the mockup's SVG units, centred on the hexagon, y up; CHIN_K scales them.
CHIN_K = 0.0088
CHIN_POS = (0.0, 0.2, 0.026)
CHIN_HEX = [(-118, 0), (-84, -49), (84, -49), (118, 0), (84, 49), (-84, 49)]  # CCW
CHIN_RED = [(-100, 0), (-76, -38), (76, -38), (100, 0), (76, 38), (-76, 38)]
CHIN_BOARD = [(-152, 0), (-128, -54), (-54, -80), (54, -80), (128, -54), (152, 0), (128, 54), (54, 80), (-54, 80), (-128, 54)]


def _side_x(x):
    """Pulls the side scrolls in (the Montones sit close on both sides)."""
    return -118 + (x + 118) * 0.5 if x < -118 else x


# each scroll: start point then cubic segments (c1, c2, end), from the mockup paths (upper-left side scroll, top arch)
CHIN_SCROLL_SIDE = [(-128, 0), ((-162, 0), (-166, 37), (-142, 43)), ((-122, 48), (-114, 25), (-130, 21))]
CHIN_SCROLL_TOP = [(-44, 55), ((-30, 77), (-8, 77), (0, 61)), ((8, 77), (30, 77), (44, 55))]
CHIN_BEADS = [(-162, 0, 6), (162, 0, 6), (0, 66, 6), (0, -66, 6)]


def chin_materials():
    g = bpy.data.materials.get
    return {
        "board": g("Lacquer_ChinBoard") or mat_simple("Lacquer_ChinBoard", "#15120f", rough=0.42, Coat_Weight=0.35, Coat_Roughness=0.3),
        "brass": g("Metal_Brass") or mat_worn_metal("Metal_Brass", color="#b8862e", rough=0.3),
        "brass_pol": g("Metal_BrassPolished") or mat_worn_metal("Metal_BrassPolished", color="#dcae4c", rough=0.17, grime=0.3, scale=12),
        "yellow": g("Enamel_ChinYellow") or mat_enamel("Enamel_ChinYellow", "#f2b705"),
        "red": g("Enamel_ChinRed") or mat_enamel("Enamel_ChinRed", "#cf3a2b", crackle=False),
        "ink": g("Enamel_ChinInk") or mat_simple("Enamel_ChinInk", "#1c1a17", rough=0.45, Coat_Weight=0.3, Coat_Roughness=0.35),
        "cream": g("Enamel_ChinCream") or mat_enamel("Enamel_ChinCream", "#fbf3df", crackle=False),
        "green": g("Enamel_FileteGreen") or mat_enamel("Enamel_FileteGreen", "#2f9363", crackle=False),
        "blue": g("Enamel_FileteBlue") or mat_enamel("Enamel_FileteBlue", "#2e7fa8", crackle=False),
    }


def _u(pts, sx=1, sy=1):
    return [(x * sx * CHIN_K, y * sy * CHIN_K) for x, y in pts]


def _scroll(name, coll, path, mat, parent, z, r0, r1):
    """Tapered round tube along a cubic bezier path (fileteado stroke)."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.resolution_u = 16
    cu.bevel_mode = "ROUND"
    cu.bevel_depth = 1.0
    cu.bevel_resolution = 4
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    n = len(path)
    sp.bezier_points.add(n - 1)
    pts = [path[0]] + [seg[2] for seg in path[1:]]
    for i, bp in enumerate(sp.bezier_points):
        bp.co = (pts[i][0], pts[i][1], z)
        bp.radius = r0 + (r1 - r0) * i / (n - 1)
        bp.handle_left_type = bp.handle_right_type = "FREE"
        hl = path[i][1] if i > 0 else None
        hr = path[i + 1][0] if i < n - 1 else None
        bp.handle_left = (hl[0], hl[1], z) if hl else (2 * pts[i][0] - hr[0], 2 * pts[i][1] - hr[1], z)
        bp.handle_right = (hr[0], hr[1], z) if hr else (2 * pts[i][0] - hl[0], 2 * pts[i][1] - hl[1], z)
    o = bpy.data.objects.new(name, cu)
    coll.objects.link(o)
    cu.materials.append(mat)
    o.parent = parent
    return o


def _map_path(path, fx, fy):
    out = []
    for item in path:
        if isinstance(item[0], tuple):
            out.append(tuple((fx(x) * CHIN_K, fy(y) * CHIN_K) for x, y in item))
        else:
            out.append((fx(item[0]) * CHIN_K, fy(item[1]) * CHIN_K))
    return out


def _text_relief(name, coll, size, z, depth, mat, parent, offset=0.0, bevel=0.0):
    font = r"C:\Windows\Fonts\BOOKOSBI.TTF"
    t = text_obj(name, "CHIN", coll, size, 0, 0, z, mat, font=font, spacing=1.04)
    cu = t.data
    cu.offset = offset
    cu.extrude = depth / 2
    cu.bevel_depth = bevel
    cu.bevel_resolution = 3
    t.location.z = z + depth / 2 + bevel
    t.parent = parent
    return t


def build_chin_button(P):
    for o in [o for o in bpy.data.objects if o.name.startswith("ChinPlaque") or o.name.startswith("ChinButton")]:
        bpy.data.objects.remove(o, do_unlink=True)
    M = chin_materials()
    K = CHIN_K
    root = bpy.data.objects.new("ChinButton", None)
    P.objects.link(root)
    root.location = CHIN_POS
    root.empty_display_size = 1.0
    root["role"] = "chin_button"
    # the board: black lacquer with a brass rim
    board = rounded_poly(_u(CHIN_BOARD), 18 * K, 6)
    slab("ChinButton_Board", P, board, 0.0, 0.06, M["board"], bevel=0.018, seg=3, parent=root)
    ring_slab("ChinButton_BoardRim", P, offset_poly(board, -0.004), offset_poly(board, 6 * K), 0.0, 0.078, M["brass"], bevel=0.016, seg=3, parent=root)
    # fileteado: four side scrolls, two arches, four beads
    zs = 0.066
    side = _map_path(CHIN_SCROLL_SIDE, _side_x, lambda y: y)
    top = _map_path(CHIN_SCROLL_TOP, lambda x: x, lambda y: y)
    r0, r1 = 5.0 * K, 2.4 * K
    for i, (fx, fy) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):
        path = [(side[0][0] * fx, side[0][1] * fy)] + [tuple((a * fx, b * fy) for a, b in seg) for seg in side[1:]]
        _scroll(f"ChinButton_Scroll_Side{i}", P, path, M["green"], root, zs, r0, r1)
    for i, fy in enumerate((1, -1)):
        path = [(top[0][0], top[0][1] * fy)] + [tuple((a, b * fy) for a, b in seg) for seg in top[1:]]
        _scroll(f"ChinButton_Scroll_Arch{i}", P, path, M["green"], root, zs, r1 * 1.1, r1 * 1.1)
    for i, (bx, by, br) in enumerate(CHIN_BEADS):
        x = (_side_x(bx) if bx < 0 else -_side_x(-bx)) * K
        rr = br * K
        bead = lathe(f"ChinButton_Bead{i}", P, [(0.0, 0.0), (rr * 1.25, 0.0), (rr * 1.25, 0.014), (rr * 1.05, 0.022), (0.0, 0.024)], 32, M["brass_pol"])
        bead.location = (x, by * K, 0.06)
        bead.parent = root
        dome = lathe(f"ChinButton_BeadEnamel{i}", P, [(0.0, 0.03), (rr, 0.018), (rr * 0.92, 0.028), (rr * 0.6, 0.036), (0.0, 0.04)], 32, M["blue"])
        dome.location = (x, by * K, 0.06)
        dome.parent = root
    # brass collar the key sits in
    hexr = rounded_poly(_u(CHIN_HEX), 7 * K, 5)
    ring_slab("ChinButton_Collar", P, offset_poly(hexr, -9 * K), offset_poly(hexr, -4.5 * K), 0.055, 0.105, M["brass_pol"], bevel=0.012, seg=3, parent=root)
    # the key: black enamel body (the mockup's ink border), yellow enamel field, red filete line, CHIN in relief
    key = bpy.data.objects.new("ChinButton_Key", None)
    P.objects.link(key)
    key.parent = root
    key["press_travel"] = 0.05  # how far the key sinks when pressed
    slab("ChinButton_KeyBody", P, offset_poly(hexr, -3 * K), 0.06, 0.17, M["ink"], bevel=0.022, seg=4, parent=key)
    slab("ChinButton_KeyField", P, offset_poly(hexr, 3 * K), 0.16, 0.178, M["yellow"], bevel=0.006, seg=2, parent=key)
    red = rounded_poly(_u(CHIN_RED), 3 * K, 3)
    ring_slab("ChinButton_KeyFilete", P, offset_poly(red, -2.2 * K), offset_poly(red, 2.2 * K), 0.176, 0.186, M["red"], bevel=0.003, seg=2, parent=key)
    size = 74 * K
    ol = _text_relief("ChinButton_LetterOutline", P, size, 0.176, 0.018, M["ink"], key, offset=3.2 * K, bevel=0.0)
    tx = _text_relief("ChinButton_Letters", P, size, 0.19, 0.022, M["cream"], key, offset=0.0, bevel=0.006)
    centre_obj(ol, 0.0, CHIN_POS[1] + 1.5 * K)
    tx.location.x, tx.location.y = ol.location.x, ol.location.y
    return root


# build_room() lives in room.py


def mat_floor():
    m = new_mat("Floor_Tiles")
    b = NB(m)
    tc = b.n("ShaderNodeTexCoord")
    chk = b.n("ShaderNodeTexChecker", Vector=tc.outputs["Object"], Scale=0.9, Color1=hexc("#1d1712"), Color2=hexc("#5c4c3a"))
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=2.0, Detail=8.0)
    col = b.mix(0.5, chk.outputs["Color"], b.ramp(nz.outputs["Fac"], [(0.3, (0.5, 0.5, 0.5, 1)), (0.7, (1, 1, 1, 1))]), "MULTIPLY")
    b.bsdf(Base_Color=col, Roughness=0.35)
    return m


def build_lamp():
    L = get_coll("Lighting")
    clear_coll(L)
    shade_out = mat_enamel("Enamel_LampGreen", "#1f4a36", crackle=True)
    shade_in = mat_simple("Enamel_LampInside", "#f2ead6", rough=0.3)
    lamp = bpy.data.objects.new("HangingLamp", None)
    L.objects.link(lamp)
    lamp.location = (0.6, 1.2, 9.2)
    prof = [(0.0, 0.9), (0.22, 0.9), (0.3, 0.72), (1.3, 0.05), (1.36, 0.0)]
    sh = lathe("HangingLamp_Shade", L, prof, 64, shade_out)
    sh.parent = lamp
    sol = sh.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.03
    sh.data.materials.append(shade_in)
    sol.material_offset = 1
    bulb = lathe("HangingLamp_Bulb", L, [(0, 0.55), (0.12, 0.5), (0.2, 0.35), (0.17, 0.2), (0, 0.14)], 24,
                 mat_simple("Bulb_Emission", "#ffe2a8", Emission_Color=hexc("#ffcf88"), Emission_Strength=30.0))
    bulb.parent = lamp
    bulb.visible_shadow = False
    cord = box("HangingLamp_Cord", L, (0.03, 0.03, 12), (0, 0, 6.9), mat_simple("Cord_Black", "#111111", rough=0.6))
    cord.parent = lamp
    spot_d = bpy.data.lights.new("Key_LampSpot", "SPOT")
    spot_d.energy = 4000
    spot_d.color = (1.0, 0.8, 0.58)
    spot_d.spot_size = math.radians(115)
    spot_d.spot_blend = 0.6
    spot_d.shadow_soft_size = 0.35
    spot = bpy.data.objects.new("Key_LampSpot", spot_d)
    L.objects.link(spot)
    spot.location = (0.6, 1.2, 9.22)
    pt_d = bpy.data.lights.new("Lamp_Glow", "POINT")
    pt_d.energy = 60
    pt_d.color = (1.0, 0.78, 0.5)
    pt_d.shadow_soft_size = 0.2
    pt = bpy.data.objects.new("Lamp_Glow", pt_d)
    L.objects.link(pt)
    pt.location = (0.6, 1.2, 9.3)
    # cool rim from the side so the cards/edges read
    rim_d = bpy.data.lights.new("Rim_Cool", "AREA")
    rim_d.energy = 900
    rim_d.color = (0.62, 0.74, 1.0)
    rim_d.size = 6
    rim = bpy.data.objects.new("Rim_Cool", rim_d)
    L.objects.link(rim)
    rim.location = (-14, -6, 8)
    rim.rotation_euler = (math.radians(55), 0, math.radians(-115))
    # small warm practical on the props corner (as if from a wall lamp off-frame)
    pd = bpy.data.lights.new("Props_Fill", "AREA")
    pd.energy = 900
    pd.size = 3.0
    pd.color = (1.0, 0.7, 0.45)
    po = bpy.data.objects.new("Props_Fill", pd)
    L.objects.link(po)
    po.location = (-5.0, 1.0, 5.0)
    po.rotation_euler = (Vector((-7.0, 4.8, 1.0)) - po.location).to_track_quat("-Z", "Y").to_euler()
    # soft fill from the player's side so the raised Mano reads
    fd = bpy.data.lights.new("Front_Fill", "AREA")
    fd.energy = 500
    fd.size = 8
    fd.color = (1.0, 0.86, 0.7)
    fo = bpy.data.objects.new("Front_Fill", fd)
    L.objects.link(fo)
    fo.location = (0, -11, 4)
    fo.rotation_euler = (Vector((0, -3, 0.6)) - fo.location).to_track_quat("-Z", "Y").to_euler()
    # world: very dim warm ambience
    w = S.world or bpy.data.worlds.new("World")
    S.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = hexc("#120c08")
    bg.inputs["Strength"].default_value = 1.0
    return L


def build_cameras():
    L = get_coll("Lighting")
    def cam(name, loc, target, lens, fstop=None, focus=None):
        cd = bpy.data.cameras.get(name) or bpy.data.cameras.new(name)
        cd.lens = lens
        o = bpy.data.objects.get(name) or bpy.data.objects.new(name, cd)
        if o.name not in L.objects:
            L.objects.link(o)
        o.location = loc
        d = Vector(target) - Vector(loc)
        o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        if fstop:
            cd.dof.use_dof = True
            cd.dof.aperture_fstop = fstop
            cd.dof.focus_distance = focus or d.length
        return o
    g = cam("Cam_Game", (0, -12.0, 9.4), (0, 1.4, 0), 30, fstop=0.22)  # scene units are large: tiny f-stop for visible DOF
    g.data.dof.focus_distance = (Vector((0, -0.8, 0)) - g.location).length
    c = cam("Cam_Closeup", (1.6, -7.6, 3.4), (0.4, -1.9, 0.0), 40, fstop=2.8)
    c.data.dof.focus_distance = (Vector((0.6, -3.0, 0.0)) - c.location).length
    b = cam("Cam_ChinCloseup", (0.0, -2.9, 3.3), (0.0, 0.2, 0.1), 50, fstop=0.5)  # renders/chin-button-closeup.png
    b.data.dof.focus_distance = (Vector((0.0, 0.2, 0.15)) - b.location).length
    S.camera = g
    return g, c


def render_settings(samples=48):
    S.render.engine = "BLENDER_EEVEE"
    S.render.resolution_x = 1600
    S.render.resolution_y = 900
    S.render.resolution_percentage = 100
    S.eevee.taa_render_samples = samples
    S.eevee.use_raytracing = True
    S.view_settings.view_transform = "Khronos PBR Neutral"
    S.view_settings.look = "None"
    S.view_settings.exposure = -0.35
