"""Card meshes (real thickness, rounded corners, face/back/edge materials) and the mid-game layout."""
import bpy, bmesh, math, random, os
from mathutils import Vector

CW, CH, CT, CR = 1.0, 1.4, 0.008, 0.07


def card_material(key):
    name = "Card_" + key
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    b = NB(m)
    tex = b.n("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(TEX, "cards", key + ".png"), check_existing=True)
    tex.interpolation = "Cubic"
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=30.0, Detail=6.0)
    bump = b.n("ShaderNodeBump", Strength=0.06, Distance=0.002, Height=nz.outputs["Fac"])
    b.bsdf(Base_Color=tex.outputs["Color"], Roughness=0.48, Coat_Weight=0.12, Coat_Roughness=0.25, Normal=bump.outputs[0])
    return m


def card_edge_material():
    m = bpy.data.materials.get("Card_Edge")
    if m:
        return m
    m = bpy.data.materials.new("Card_Edge")
    b = NB(m)
    b.bsdf(Base_Color=hexc("#e4d6b4"), Roughness=0.8)
    return m


def stack_edge_material():
    m = bpy.data.materials.get("Card_StackEdge")
    if m:
        return m
    m = bpy.data.materials.new("Card_StackEdge")
    b = NB(m)
    tc = b.n("ShaderNodeTexCoord")
    mp = b.n("ShaderNodeMapping", Vector=tc.outputs["Object"], Scale=(1, 1, 1 / CT))
    w = b.n("ShaderNodeTexWave", _wave_type="BANDS", _bands_direction="Z", Vector=mp.outputs[0], Scale=6.2832 / 6.2832, Distortion=0.4, Detail=1.0)
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=12.0)
    col = b.ramp(w.outputs["Fac"], [(0.0, hexc("#a8977a")), (0.35, hexc("#e8dcbf")), (1.0, hexc("#efe4c8"))])
    col = b.mix(0.4, col, b.ramp(nz.outputs["Fac"], [(0.3, (0.75, 0.7, 0.62, 1)), (0.7, (1, 1, 1, 1))]), "MULTIPLY")
    b.bsdf(Base_Color=col, Roughness=0.85)
    return m


BACK = "back_1"  # the red back of Baraja 1: the table scene is a one-Baraja Partida


def card_mesh(name, face_key, thickness=CT, top="face", back=BACK):
    """Rounded-corner slab. Material slots: 0 top, 1 bottom, 2 edge. UVs map the full texture to the card."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    pts = rrect_pts(CW, CH, CR, 6)
    bot = [bm.verts.new((x, y, 0)) for x, y in pts]
    topv = [bm.verts.new((x, y, thickness)) for x, y in pts]
    ft = bm.faces.new(topv)
    ft.material_index = 0
    fb = bm.faces.new(list(reversed(bot)))
    fb.material_index = 1
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((bot[i], bot[j], topv[j], topv[i]))
        f.material_index = 2
    for lp in ft.loops:
        lp[uvl].uv = (lp.vert.co.x / CW + 0.5, lp.vert.co.y / CH + 0.5)
    for lp in fb.loops:
        lp[uvl].uv = (0.5 - lp.vert.co.x / CW, lp.vert.co.y / CH + 0.5)
    bm.to_mesh(me)
    bm.free()
    if top == "face":
        me.materials.append(card_material(face_key))
        me.materials.append(card_material(back))
    else:
        me.materials.append(card_material(back))
        me.materials.append(card_material(face_key))
    me.materials.append(card_edge_material() if thickness <= CT * 1.5 else stack_edge_material())
    return me


def place_card(coll, key, x, y, z, rot_deg, name=None, face_up=True):
    me = bpy.data.meshes.get("CardMesh_" + key + ("" if face_up else "_down")) or card_mesh("CardMesh_" + key + ("" if face_up else "_down"), key, top="face" if face_up else "back")
    o = bpy.data.objects.new(name or ("Card_" + key), me)
    coll.objects.link(o)
    o.location = (x, y, z)
    o.rotation_euler = (0, 0, math.radians(rot_deg))
    return o


def place_deck(coll, name, x, y, n_cards, rot_deg, seed=1):
    """A Mazo: a few slightly misaligned chunks of stacked cards, back up."""
    rnd = random.Random(seed)
    root = bpy.data.objects.new(name, None)
    coll.objects.link(root)
    root.location = (x, y, 0.026)
    root.rotation_euler.z = math.radians(rot_deg)
    chunks = 4
    per = n_cards // chunks
    z = 0.0
    for k in range(chunks):
        t = per * CT
        me = bpy.data.meshes.get(f"DeckChunk_{per}") or card_mesh(f"DeckChunk_{per}", BACK, thickness=t, top="back")
        o = bpy.data.objects.new(f"{name}_Chunk{k}", me)
        coll.objects.link(o)
        o.parent = root
        o.location = (rnd.uniform(-0.025, 0.025), rnd.uniform(-0.025, 0.025), z)
        o.rotation_euler.z = math.radians(rnd.uniform(-2.0, 2.0))
        z += t + 0.0004
    return root


def build_cards():
    C = get_coll("Cards")
    for o in list(C.all_objects):
        bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(3)
    FZ = 0.0265  # felt top
    # Montones: face-up central piles, slightly messy
    piles = {"Monton_Left": (-2.1, 0.2, ["copa_02", "espada_03", "basto_04", "oro_05"]),
             "Monton_Right": (2.1, 0.2, ["basto_09", "espada_11", "copa_10", "oro_08"])}
    # NB: the right pile ends on 8_oro... the left on 5_oro: no Chin on the table right now.
    for pname, (px, py, keys) in piles.items():
        root = bpy.data.objects.new(pname, None)
        C.objects.link(root)
        root.location = (px, py, FZ)
        for i, k in enumerate(keys):
            o = place_card(C, k, rnd.uniform(-0.09, 0.09), rnd.uniform(-0.09, 0.09), i * (CT + 0.0006), rnd.uniform(-16, 16), name=f"{pname}_{i}_{k}")
            o.parent = root
    # Near player's Mano (4 slots) and opponent's Mano
    near = ["oro_06", "espada_01", "copa_11", "comodin"]
    far = ["copa_03", "oro_12", "basto_09", "espada_06"]
    xs = [-1.95, -0.65, 0.65, 1.95]
    # Near player's Mano: raised toward the player on a wooden card rack (atril), like the mockup's lifted hand
    TH = math.radians(56)  # lean of the cards from horizontal
    y_r, z_r = -3.55, FZ + 0.1
    build_card_rack(y_r, z_r, TH)
    fan = [-3.0, -1.0, 1.0, 3.0]

    def lean(o, x, dz_back=0.0, yaw=0.0):
        o.rotation_mode = "ZXY"
        o.rotation_euler = (TH, 0, math.radians(yaw))
        # card bottom edge (local y=-CH/2) sits in the rack groove; dz_back pushes a card behind another
        nrm = Vector((0, -math.sin(TH), math.cos(TH)))
        up = Vector((0, math.cos(TH), math.sin(TH)))
        p = Vector((x, y_r, z_r)) + up * (CH / 2) + nrm * (0.004 + dz_back)
        o.location = p

    for i, k in enumerate(near):
        o = place_card(C, k, 0, 0, 0, 0, name=f"Mano_Near_{i}_{k}")
        lean(o, xs[i], CT + 0.004 if i == 2 else 0.0, fan[i])
    # Apilar: slot 2 holds two 11s; the lower one sits just behind, shifted so its edge and index peek out
    o = place_card(C, "espada_11", 0, 0, 0, 0, name="Mano_Near_2_under_espada_11")
    lean(o, xs[2] + 0.13, 0.0, fan[2] - 4)
    for i, k in enumerate(far):
        place_card(C, k, -xs[i], 3.25, FZ, 180 + rnd.uniform(-2.5, 2.5), name=f"Mano_Far_{i}_{k}")
    # Mazos
    place_deck(C, "Mazo_Near", 4.55, -2.9, 24, 4, seed=2)
    place_deck(C, "Mazo_Far", -4.55, 3.1, 20, 183, seed=5)
    return C


def build_card_rack(y_r, z_r, th, x0=-2.75, x1=2.75):
    """Wooden atril the near Mano leans on: front lip, groove and a slanted back support."""
    P = get_coll("Props")
    old = bpy.data.objects.get("CardRack")
    if old:
        bpy.data.objects.remove(old)
    d = Vector((0, math.cos(th), math.sin(th)))
    g = Vector((0, y_r, z_r))
    f = g + d * 0.42
    zb = z_r - 0.1  # felt level
    prof = [(y_r - 0.15, zb), (y_r - 0.15, z_r + 0.05), (y_r - 0.07, z_r + 0.05), (y_r - 0.07, z_r), (y_r, z_r),
            (f.y, f.z), (f.y + 0.1, f.z), (f.y + 0.45, zb)]
    me = bpy.data.meshes.new("CardRack")
    bm = bmesh.new()
    left = [bm.verts.new((x0, y, z)) for y, z in prof]
    right = [bm.verts.new((x1, y, z)) for y, z in prof]
    bm.faces.new(left)
    bm.faces.new(list(reversed(right)))
    n = len(prof)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((left[i], left[j], right[j], right[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new("CardRack", me)
    P.objects.link(o)
    me.materials.append(bpy.data.materials.get("Wood_Dark") or mat_wood("Wood_Dark", dark="#120905", light="#3a2414", scale=1.5))
    md = o.modifiers.new("Bevel", "BEVEL")
    md.width = 0.02
    md.segments = 2
    md.limit_method = "ANGLE"
    smooth(o, 40)
    return o


SHEET_ROWS = [["oro_01", "copa_04", "espada_07", "basto_09", "comodin"], ["espada_10", "copa_11", "oro_12", "back_1", "back_2", "back_3"]]


def render_card_sheet(path=os.path.join(ROOT, "renders", "cards-sheet.png")):
    """Flat contact sheet in its own 'CardSheet' scene: one numbered card per suit, the 10, 11 and 12,
    the comodin and the three backs (one per Baraja), lit evenly from above and shot with an ortho camera."""
    sc = bpy.data.scenes.get("CardSheet") or bpy.data.scenes.new("CardSheet")
    coll = sc.collection
    for o in list(coll.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1600, 900, 100
    sc.eevee.taa_render_samples = 48
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.world = bpy.data.worlds.get("CardSheetWorld") or bpy.data.worlds.new("CardSheetWorld")
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = hexc("#2a2420")
    bg.inputs["Strength"].default_value = 0.6
    floor_m = bpy.data.materials.get("CardSheet_Felt") or mat_felt("CardSheet_Felt")
    floor = bpy.data.objects.new("CardSheet_Floor", mesh_from_polys("CardSheet_Floor", [[(-8, -5), (8, -5), (8, 5), (-8, 5)]], -0.001))
    coll.objects.link(floor)
    floor.data.materials.append(floor_m)
    gap = 0.16
    for r, row in enumerate(SHEET_ROWS):
        x0 = -(len(row) - 1) * (CW + gap) / 2
        y = (0.5 - r) * (CH + 0.26)
        for i, key in enumerate(row):
            face_up = not key.startswith("back")
            me = bpy.data.meshes.get("CardMesh_" + key) or card_mesh("CardMesh_" + key, key, top="face") if face_up else \
                bpy.data.meshes.get("CardMesh_" + key + "_up") or card_mesh("CardMesh_" + key + "_up", "oro_01", top="back", back=key)
            o = bpy.data.objects.new("CardSheet_" + key, me)
            coll.objects.link(o)
            o.location = (x0 + i * (CW + gap), y, 0)
    ld = bpy.data.lights.get("CardSheet_Key") or bpy.data.lights.new("CardSheet_Key", "AREA")
    ld.energy, ld.size, ld.color = 900, 12, (1.0, 0.94, 0.86)
    lo = bpy.data.objects.new("CardSheet_Key", ld)
    coll.objects.link(lo)
    lo.location = (0.0, -1.5, 6.0)
    lo.rotation_euler = (math.radians(14), 0, 0)
    cd = bpy.data.cameras.get("Cam_CardSheet") or bpy.data.cameras.new("Cam_CardSheet")
    cd.type = "ORTHO"
    cd.ortho_scale = 7.6
    cam = bpy.data.objects.new("Cam_CardSheet", cd)
    coll.objects.link(cam)
    cam.location = (0, 0, 5)
    sc.camera = cam
    win = bpy.context.window
    prev = win.scene
    win.scene = sc
    try:
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True, scene=sc.name)
    finally:
        win.scene = prev
    return path
