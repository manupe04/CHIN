"""Bakes the bodegon scene and exports it for the real-time web table (public/bodegon/).

Run it headless from the repository root; it only reads chin-bodegon.blend and never saves it:

  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b blender/chin-bodegon.blend \
      --python blender/scripts/export_web.py -- [--scratch DIR] [--skip-cards] [--skip-scene]

What it writes:
  public/bodegon/env.glb        table, Tapete + stitching, card rack, props, tavern background, hanging lamp
  public/bodegon/chin.glb       the CHIN button; node "ChinButton_Key" sinks by extras.press_travel
  public/bodegon/powerups.glb   one node per PowerId ("PU_estocada", ...) plus "PU_hidden" (neutral, for the Rival)
  public/bodegon/cards/*.webp   the 52 card textures (512 x 717): 48 numbered, comodin, back_1..back_3
  src/ui/table3d/anchors.ts     where things sit, read from the scene (three.js axes: y up, +z toward the player)

Procedural materials are baked to image textures (material properties only: base colour, and roughness /
metallic when they vary; no lighting and no normal maps). Everything happens in memory on realized copies; if
--scratch is given, the baked working file is saved there for inspection.
"""
import bpy, bmesh, json, math, os, sys
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

if not bpy.app.background:
    raise SystemExit("export_web.py runs headless only (blender -b ...): it rebuilds objects and must never touch an open session")

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(REPO, "public", "bodegon")
ANCHORS_TS = os.path.join(REPO, "src", "ui", "table3d", "anchors.ts")
CARDS_SRC = os.path.join(REPO, "blender", "textures", "cards")
SCRATCH = ARGS[ARGS.index("--scratch") + 1] if "--scratch" in ARGS else None

S = bpy.data.scenes["Scene"]
VL = S.view_layers[0]
os.makedirs(OUT, exist_ok=True)


def log(*a):
    print("[export_web]", *a, flush=True)


def three(v):
    """Blender (Z up, -Y toward the player) to three.js (Y up, +Z toward the player)."""
    return [round(v[0], 4), round(v[2], 4), round(-v[1], 4)]


# --------------------------------------------------------------------------------------------- anchors
def write_anchors():
    o = bpy.data.objects
    dg = bpy.context.evaluated_depsgraph_get()

    def top_z(name):
        ob = o[name]
        return max((ob.matrix_world @ Vector(c)).z for c in ob.evaluated_get(dg).bound_box)

    near = sorted([x for x in o if x.name.startswith("Mano_Near_") and "_under_" not in x.name], key=lambda x: x.location.x)
    far = sorted([x for x in o if x.name.startswith("Mano_Far_")], key=lambda x: x.location.x)
    xs = [x.location.x for x in near]
    gap = (xs[-1] - xs[0]) / (len(xs) - 1)
    hand_c = three(near[1].location)
    pu_near = sorted([x for x in o if x.name.startswith("PU_Near_") and x.parent is None], key=lambda x: x.location.x)
    pu_far = sorted([x for x in o if x.name.startswith("PU_Far_") and x.parent is None], key=lambda x: -x.location.x)
    cam = o["Cam_Game"]
    look = cam.matrix_world.translation + (cam.matrix_world.to_quaternion() @ Vector((0, 0, -1))) * 1.0
    # where the view axis meets the table top
    p0 = cam.matrix_world.translation
    d = (look - p0).normalized()
    t = -p0.z / d.z
    target = p0 + d * t
    hfov = 2 * math.atan(cam.data.sensor_width / 2 / cam.data.lens)
    spot = o["Key_LampSpot"]
    chin = o["ChinButton"]
    board = o["ChinButton_Board"]
    bb = [board.matrix_world @ Vector(c) for c in board.bound_box]
    lights = []
    for L in bpy.data.collections["Background"].all_objects:
        if L.type == "LIGHT":
            lights.append({"name": L.name, "kind": L.data.type.lower(), "pos": three(L.matrix_world.translation),
                           "color": [round(c, 3) for c in L.data.color], "energy": round(L.data.energy, 1)})
    rack = o["CardRack"]
    rb = [rack.matrix_world @ Vector(c) for c in rack.bound_box]
    A = {
        "feltY": round(top_z("Tapete"), 4),
        "card": {"w": 1.0, "h": 1.4},
        "piles": [three(o["Monton_Left"].location), three(o["Monton_Right"].location)],
        "myHand": {"x": round(sum(xs) / len(xs), 4), "y": hand_c[1], "z": hand_c[2], "gap": round(gap, 4),
                   "tilt": round(near[0].rotation_euler.x, 4), "fan": [round(x.rotation_euler.z, 4) for x in near]},
        "foeHand": {"x": round(sum(x.location.x for x in far) / len(far), 4), "z": round(-far[0].location.y, 4),
                    "gap": round((far[-1].location.x - far[0].location.x) / (len(far) - 1), 4)},
        "decks": [{"pos": three(o["Mazo_Near"].location), "yaw": round(o["Mazo_Near"].rotation_euler.z, 4)},
                  {"pos": three(o["Mazo_Far"].location), "yaw": round(o["Mazo_Far"].rotation_euler.z - math.pi, 4)}],
        "chin": {"pos": three(chin.location), "halfW": round(max(abs(v.x - chin.location.x) for v in bb), 4),
                 "halfD": round(max(abs(v.y - chin.location.y) for v in bb), 4)},
        "rack": {"front": round(-min(v.y for v in rb), 4), "back": round(-max(v.y for v in rb), 4), "top": round(max(v.z for v in rb), 4)},
        "myPowers": [{"pos": three(x.location), "yaw": round(x.rotation_euler.z, 4)} for x in pu_near],
        "foePowers": [{"pos": three(x.location), "yaw": round(x.rotation_euler.z - math.pi, 4)} for x in pu_far],
        "camera": {"pos": three(p0), "look": three(target), "hfov": round(hfov, 4)},
        "lamp": {"pos": three(spot.matrix_world.translation), "angle": round(spot.data.spot_size / 2, 4),
                 "blend": round(spot.data.spot_blend, 3), "color": [round(c, 3) for c in spot.data.color]},
        "lights": lights,
    }
    body = json.dumps(A, indent=2)
    with open(ANCHORS_TS, "w", encoding="utf8", newline="\n") as f:
        f.write("/**\n * Generated by blender/scripts/export_web.py from blender/chin-bodegon.blend: do not edit by hand.\n"
                " * Positions in three.js axes (y up, +z toward the player), one unit is one card width.\n */\n")
        f.write(f"export const ANCHORS = {body} as const;\n")
    log("anchors ->", ANCHORS_TS)
    return A


# --------------------------------------------------------------------------------------------- cards
def export_cards():
    dst = os.path.join(OUT, "cards")
    os.makedirs(dst, exist_ok=True)
    sc = bpy.data.scenes.new("WebCardSave")
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    s = sc.render.image_settings
    s.file_format = "WEBP"
    s.color_mode = "RGB"
    s.quality = 82
    n = 0
    for f in sorted(os.listdir(CARDS_SRC)):
        if not f.endswith(".png"):
            continue
        img = bpy.data.images.load(os.path.join(CARDS_SRC, f))
        img.scale(512, 717)
        img.save_render(os.path.join(dst, f[:-4] + ".webp"), scene=sc, quality=82)
        bpy.data.images.remove(img)
        n += 1
    bpy.data.scenes.remove(sc)
    # drop textures whose source is gone (for example the single back.webp before one back per Baraja)
    keep = {f[:-4] for f in os.listdir(CARDS_SRC) if f.endswith(".png")}
    for f in os.listdir(dst):
        if f.endswith(".webp") and f[:-5] not in keep:
            os.remove(os.path.join(dst, f))
            log("removed stale", f)
    log("cards:", n)


# --------------------------------------------------------------------------------------------- scene helpers
WORK = bpy.data.collections.new("WebWork")
S.collection.children.link(WORK)


def subtree(o):
    yield o
    for c in o.children:
        yield from subtree(c)


def realize(o, rel=None, name=None):
    """A plain mesh copy of an evaluated object (modifiers applied, curves and text filled)."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = o.evaluated_get(dg)
    try:
        me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
    except RuntimeError:
        return None
    if not me.polygons:
        bpy.data.meshes.remove(me)
        return None
    for i, s in enumerate(o.material_slots):
        if s.link == "OBJECT" and i < len(me.materials):
            me.materials[i] = s.material
    n = bpy.data.objects.new(name or (o.name + "~"), me)
    n.matrix_world = (rel.inverted() @ o.matrix_world) if rel else o.matrix_world.copy()
    WORK.objects.link(n)
    return n


def split_by_material(o):
    me = o.data
    used = sorted({p.material_index for p in me.polygons})
    if len(used) <= 1:
        m = me.materials[used[0]] if me.materials and used[0] < len(me.materials) else None
        me.materials.clear()
        me.materials.append(m)
        for p in me.polygons:
            p.material_index = 0
        return [o]
    out = []
    for idx in used:
        m2 = me.copy()
        bm = bmesh.new()
        bm.from_mesh(m2)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != idx], context="FACES")
        for f in bm.faces:
            f.material_index = 0
        bm.to_mesh(m2)
        bm.free()
        mat = me.materials[idx] if idx < len(me.materials) else None
        m2.materials.clear()
        m2.materials.append(mat)
        n = bpy.data.objects.new(f"{o.name}.m{idx}", m2)
        n.matrix_world = o.matrix_world.copy()
        WORK.objects.link(n)
        out.append(n)
    bpy.data.objects.remove(o)
    return out


def tri_count(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def decimate(o, max_tris):
    t = tri_count(o)
    if t <= max_tris:
        return o
    md = o.modifiers.new("Dec", "DECIMATE")
    md.ratio = max(0.05, max_tris / t)
    n = realize(o, name=o.name)
    bpy.data.objects.remove(o)
    return n


def select(objs, active=None):
    for x in VL.objects:
        x.select_set(False)
    for x in objs:
        x.select_set(True)
    VL.objects.active = active or objs[0]


def principled(m):
    if not m or not m.use_nodes:
        return None
    out = next((n for n in m.node_tree.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output), None)
    if not out or not out.inputs["Surface"].links:
        return None
    n = out.inputs["Surface"].links[0].from_node
    return n if n.type == "BSDF_PRINCIPLED" else None


def varies(sock):
    return bool(sock.links) and sock.links[0].from_node.type != "TEX_IMAGE"


def needs_bake(m):
    p = principled(m)
    return bool(p) and any(varies(p.inputs[k]) for k in ("Base Color", "Roughness", "Metallic"))


def pow2(x, lo, hi):
    s = lo
    while s < x and s < hi:
        s *= 2
    return s


def world_area(objs):
    a = 0.0
    for o in objs:
        mw = o.matrix_world
        for p in o.data.polygons:
            vs = [mw @ o.data.vertices[i].co for i in p.vertices]
            for k in range(1, len(vs) - 1):
                a += ((vs[k] - vs[0]).cross(vs[k + 1] - vs[0])).length / 2
    return a


def bake_pass(m, objs, img, feed):
    """Bakes what `feed(nt, emission_color_socket)` wires into an Emission shader, into img."""
    nt = m.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL" and n.is_active_output)
    prev = out.inputs["Surface"].links[0].from_socket
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.0
    feed(nt, em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.nodes.active = tex
    select(objs)
    bpy.ops.object.bake(type="EMIT", margin=6, margin_type="EXTEND", use_clear=True, target="IMAGE_TEXTURES")
    nt.links.new(prev, out.inputs["Surface"])
    nt.nodes.remove(em)
    nt.nodes.remove(tex)


def bake_material(m, objs, size):
    nt = m.node_tree
    p = principled(m)
    # procedural lookups by UV keep reading the original UV map once the bake map is added
    old_uv = next((o.data.uv_layers[0].name for o in objs if o.data.uv_layers), None)
    for n in list(nt.nodes):
        if n.type == "TEX_COORD" and n.outputs["UV"].links and old_uv:
            uvn = nt.nodes.new("ShaderNodeUVMap")
            uvn.uv_map = old_uv
            for l in list(n.outputs["UV"].links):
                nt.links.new(uvn.outputs[0], l.to_socket)
    for o in objs:
        uv = o.data.uv_layers.new(name="BakeUV")
        o.data.uv_layers.active = uv
        uv.active_render = True
    select(objs)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.006, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    col_src = p.inputs["Base Color"].links[0].from_socket if varies(p.inputs["Base Color"]) else None
    rough_src = p.inputs["Roughness"].links[0].from_socket if varies(p.inputs["Roughness"]) else None
    metal_src = p.inputs["Metallic"].links[0].from_socket if varies(p.inputs["Metallic"]) else None
    col_img = rm_img = None
    if col_src:
        col_img = bpy.data.images.new(f"{m.name}_col", size, size, alpha=False)
        bake_pass(m, objs, col_img, lambda nt_, s: nt_.links.new(col_src, s))
    if rough_src or metal_src:
        rm_img = bpy.data.images.new(f"{m.name}_rm", size // 2, size // 2, alpha=False, is_data=True)
        rm_img.colorspace_settings.name = "Non-Color"

        def feed(nt_, s):
            cc = nt_.nodes.new("ShaderNodeCombineColor")
            cc.inputs[0].default_value = 1.0
            if rough_src:
                nt_.links.new(rough_src, cc.inputs[1])
            else:
                cc.inputs[1].default_value = p.inputs["Roughness"].default_value
            if metal_src:
                nt_.links.new(metal_src, cc.inputs[2])
            else:
                cc.inputs[2].default_value = p.inputs["Metallic"].default_value
            nt_.links.new(cc.outputs[0], s)
        bake_pass(m, objs, rm_img, feed)
    # rewire: textures in, procedural graph and bump out
    for k in ("Normal", "Coat Normal"):
        if k in p.inputs:
            for l in list(p.inputs[k].links):
                nt.links.remove(l)
    if col_img:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = col_img
        nt.links.new(t.outputs["Color"], p.inputs["Base Color"])
        col_img.pack()
    if rm_img:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = rm_img
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(t.outputs["Color"], sep.inputs[0])
        nt.links.new(sep.outputs[1], p.inputs["Roughness"])
        nt.links.new(sep.outputs[2], p.inputs["Metallic"])
        rm_img.pack()
    # drop nodes no longer feeding the output
    keep = set()

    def walk(n):
        if n in keep:
            return
        keep.add(n)
        for i in n.inputs:
            for l in i.links:
                walk(l.from_node)
    for n in nt.nodes:
        if n.type == "OUTPUT_MATERIAL":
            walk(n)
    for n in list(nt.nodes):
        if n not in keep:
            nt.nodes.remove(n)
    for o in objs:
        for uv in list(o.data.uv_layers):
            if uv.name != "BakeUV":
                o.data.uv_layers.remove(uv)


def prepare(objs, tag, density, lo, hi):
    """Gives each material of the group its own copy, bakes the procedural ones, strips unused UVs."""
    by_mat = {}
    for o in objs:
        by_mat.setdefault(o.data.materials[0], []).append(o)
    for m, group in by_mat.items():
        if m is None:
            continue
        mc = m.copy()
        mc.name = f"{tag}_{m.name}"
        for o in group:
            o.data.materials[0] = mc
        if needs_bake(mc):
            size = pow2(math.sqrt(world_area(group)) * density, lo, hi)
            log(f"bake {mc.name}: {len(group)} objects, {size}px")
            bake_material(mc, group, size)
        else:
            for o in group:
                while o.data.uv_layers:
                    o.data.uv_layers.remove(o.data.uv_layers[0])
    return by_mat


def claim(name):
    """Frees `name` for an exported node: a source object holding it is renamed (in memory only)."""
    other = bpy.data.objects.get(name)
    if other:
        other.name = name + "~src"
    return name


def join(objs, name):
    objs = [o for o in objs if o]
    if len(objs) > 1:
        select(objs, objs[0])
        with bpy.context.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
            bpy.ops.object.join()
    o = objs[0]
    o.name = claim(name)
    o.data.name = name
    return o


def export(objs, path):
    select(objs)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_apply=False,
                              export_image_format="WEBP", export_image_quality=80, export_extras=True,
                              export_yup=True, export_animations=False, export_lights=False, export_cameras=False,
                              export_materials="EXPORT", export_normals=True, export_texcoords=True)
    log("wrote", path, os.path.getsize(path) // 1024, "KB")


# --------------------------------------------------------------------------------------------- environment
def visible_from_game(o, cam):
    """Keeps anything that could show from Cam_Game, with room for the taller view of narrow screens."""
    pts = [world_to_camera_view(S, cam, o.matrix_world @ Vector(c)) for c in o.bound_box]
    if all(p.z <= 0 for p in pts):
        return False
    mx, my = 0.12, 0.9
    if all(p.x < -mx for p in pts) or all(p.x > 1 + mx for p in pts):
        return False
    if all(p.y < -my for p in pts) or all(p.y > 1 + my for p in pts):
        return False
    return True


def export_env():
    cam = bpy.data.objects["Cam_Game"]
    src = list(bpy.data.collections["Table"].all_objects)
    chin = set(subtree(bpy.data.objects["ChinButton"]))
    src += [x for o in bpy.data.collections["Props"].objects if o not in chin for x in subtree(o)]
    src += list(bpy.data.collections["Background"].all_objects)
    src += list(subtree(bpy.data.objects["HangingLamp"]))
    seen = set()
    parts = {"table": [], "back": []}
    back_names = {o.name for o in bpy.data.collections["Background"].all_objects}
    for o in src:
        if o in seen or o.type not in ("MESH", "CURVE", "FONT") or o.hide_render:
            continue
        seen.add(o)
        if not visible_from_game(o, cam):
            continue
        n = realize(o)
        if not n:
            continue
        back = o.name in back_names
        n = decimate(n, 1200 if back else 9000)
        parts["back" if back else "table"] += split_by_material(n)
    out = []
    for key, objs in parts.items():
        density = 28 if key == "back" else 80
        by_mat = prepare(objs, key, density, 64, 1024 if key == "back" else 2048)
        for m, group in by_mat.items():
            out.append(join(group, f"{'Back' if key == 'back' else 'Table'}_{(m.name if m else 'none').split('_', 1)[-1]}"))
    export(out, os.path.join(OUT, "env.glb"))


# --------------------------------------------------------------------------------------------- CHIN button
def export_chin():
    root = bpy.data.objects["ChinButton"]
    key = bpy.data.objects["ChinButton_Key"]
    key_parts = set(subtree(key))
    base, top = [], []
    for o in subtree(root):
        if o.type not in ("MESH", "CURVE", "FONT"):
            continue
        n = realize(o, rel=root.matrix_world)
        if n:
            (top if o in key_parts else base).extend(split_by_material(decimate(n, 2500)))
    prepare(base + top, "chin", 200, 64, 1024)
    b = join(base, "ChinButton_Base")
    k = join(top, "ChinButton_KeyMesh")
    r = bpy.data.objects.new(claim("ChinButton"), None)
    WORK.objects.link(r)
    ke = bpy.data.objects.new(claim("ChinButton_Key"), None)
    WORK.objects.link(ke)
    ke["press_travel"] = float(key.get("press_travel", 0.05))
    b.parent = r
    ke.parent = r
    k.parent = ke
    export([r, ke, b, k], os.path.join(OUT, "chin.glb"))


# --------------------------------------------------------------------------------------------- power ups
def hidden_piece():
    """A neutral face-down token for the Rival's pieces: a plain brass-rimmed dark disc."""
    prof = [(0.0, 0.0), (0.36, 0.0), (0.4, 0.02), (0.41, 0.07), (0.39, 0.1), (0.33, 0.1), (0.31, 0.085), (0.0, 0.085)]
    me = bpy.data.meshes.new("PU_hidden")
    bm = bmesh.new()
    seg = 40
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for i in range(seg)] for r, z in prof]
    for a in range(len(rings) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            f = bm.faces.new((rings[a][i], rings[a][j], rings[a + 1][j], rings[a + 1][i]))
            f.material_index = 1 if a >= len(rings) - 2 else 0
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()
    me.materials.append(bpy.data.materials["PU_Brass"])
    me.materials.append(bpy.data.materials["PU_Enamel_Ink"])
    o = bpy.data.objects.new("PU_hidden", me)
    WORK.objects.link(o)
    return o


def export_powerups():
    ids = ["estocada", "cerrojo", "niebla", "espejismo", "barajar", "escudo", "ojo", "servicio"]
    pieces = {}
    for pid in ids:
        root = bpy.data.objects["PU_" + pid]
        rel = root.matrix_world.copy()
        parts = []
        for o in subtree(root):
            if o.type in ("MESH", "CURVE", "FONT") and not o.hide_render:
                n = realize(o, rel=rel)
                if n:
                    parts += split_by_material(decimate(n, 1500))
        pieces[pid] = parts
    pieces["hidden"] = split_by_material(hidden_piece())
    prepare([o for ps in pieces.values() for o in ps], "pu", 170, 64, 512)
    out = [join(ps, "PU_" + pid) for pid, ps in pieces.items()]
    export(out, os.path.join(OUT, "powerups.glb"))


# --------------------------------------------------------------------------------------------- main
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.cycles.samples = 4
S.render.bake.margin = 6
write_anchors()
if "--skip-cards" not in ARGS:
    export_cards()
if "--skip-scene" not in ARGS:
    # env first: the other two rename source objects whose names they take (ChinButton, PU_*)
    export_env()
    export_chin()
    export_powerups()
if SCRATCH:
    os.makedirs(SCRATCH, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SCRATCH, "export-work.blend"), copy=True)
log("done")
