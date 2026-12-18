"""Renders the Spanish-deck card faces and the card back into textures/cards/*.png.
A dedicated 'FaceStudio' scene with emission-only flat artwork and an ortho camera is used,
so the result is a plain bitmap texture (glTF friendly)."""
import bpy, math, os
exec(open(r"C:\workspace\projects\CHIN\blender\scripts\common.py", encoding="utf8").read())

OUT = os.path.join(TEX, "cards")
os.makedirs(OUT, exist_ok=True)
PX = 1 / 512.0  # mockup pixel -> card unit (card is 1 x 1.4)
# Texture naming scheme (1024 x 1434 px PNG, RGB): "<suit>_<value two digits>.png" for the 48 numbered cards
# (oro_01 ... basto_12), plus "comodin.png" and "back.png". face_key() builds the key from a card.
SUITS = ("oro", "copa", "espada", "basto")


def face_key(suit, value):
    return f"{suit}_{value:02d}"


ALL_FACES = [face_key(s, v) for s in SUITS for v in range(1, 13)] + ["comodin", "back"]


def P(x, y):
    """Mockup canvas px (512 x 717, y down) -> card space (centred, y up)."""
    return (x * PX - 0.5, 0.7 - y * PX)


def studio():
    sc = bpy.data.scenes.get("FaceStudio") or bpy.data.scenes.new("FaceStudio")
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x = 1024
    sc.render.resolution_y = 1434
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    try:
        sc.eevee.taa_render_samples = 16
    except Exception:
        pass
    if not sc.world:
        sc.world = bpy.data.worlds.new("FaceStudioWorld")
    cam = bpy.data.objects.get("FaceStudioCam")
    if not cam:
        cd = bpy.data.cameras.new("FaceStudioCam")
        cd.type = "ORTHO"
        cd.ortho_scale = 1.4
        cam = bpy.data.objects.new("FaceStudioCam", cd)
        sc.collection.objects.link(cam)
    cam.location = (0, 0, 2)
    sc.camera = cam
    return sc


def paper_mat():
    m = bpy.data.materials.get("Studio_Paper")
    if m:
        return m
    m = bpy.data.materials.new("Studio_Paper")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    L = nt.links.new
    out = N("ShaderNodeOutputMaterial")
    em = N("ShaderNodeEmission")
    tc = N("ShaderNodeTexCoord")
    noise = N("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 5.0
    noise.inputs["Detail"].default_value = 4.0
    ramp = N("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.3
    ramp.color_ramp.elements[0].color = hexc("#f0e5ca")
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = hexc(PAPER)
    L(tc.outputs["Object"], noise.inputs["Vector"])
    L(noise.outputs["Fac"], ramp.inputs["Fac"])
    # fine fibre speckle
    n2 = N("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 420.0
    n2.inputs["Detail"].default_value = 2.0
    L(tc.outputs["Object"], n2.inputs["Vector"])
    r2 = N("ShaderNodeValToRGB")
    r2.color_ramp.elements[0].position = 0.45
    r2.color_ramp.elements[0].color = (0.86, 0.82, 0.74, 1)
    r2.color_ramp.elements[1].position = 0.62
    r2.color_ramp.elements[1].color = (1, 1, 1, 1)
    L(n2.outputs["Fac"], r2.inputs["Fac"])
    mix = N("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    L(ramp.outputs["Color"], mix.inputs[6])
    L(r2.outputs["Color"], mix.inputs[7])
    # edge darkening (handled wear near the rim)
    sep = N("ShaderNodeSeparateXYZ")
    L(tc.outputs["Object"], sep.inputs[0])
    ax = N("ShaderNodeMath"); ax.operation = "ABSOLUTE"; L(sep.outputs[0], ax.inputs[0])
    ay = N("ShaderNodeMath"); ay.operation = "ABSOLUTE"; L(sep.outputs[1], ay.inputs[0])
    dx = N("ShaderNodeMath"); dx.operation = "MULTIPLY"; dx.inputs[1].default_value = 2.0; L(ax.outputs[0], dx.inputs[0])
    dy = N("ShaderNodeMath"); dy.operation = "MULTIPLY"; dy.inputs[1].default_value = 1 / 0.7; L(ay.outputs[0], dy.inputs[0])
    mxm = N("ShaderNodeMath"); mxm.operation = "MAXIMUM"; L(dx.outputs[0], mxm.inputs[0]); L(dy.outputs[0], mxm.inputs[1])
    edge = N("ShaderNodeMapRange")
    edge.inputs["From Min"].default_value = 0.86
    edge.inputs["From Max"].default_value = 1.0
    edge.inputs["To Min"].default_value = 1.0
    edge.inputs["To Max"].default_value = 0.8
    L(mxm.outputs[0], edge.inputs["Value"])
    mix2 = N("ShaderNodeMix")
    mix2.data_type = "RGBA"
    mix2.blend_type = "MULTIPLY"
    mix2.inputs["Factor"].default_value = 1.0
    L(mix.outputs[2], mix2.inputs[6])
    L(edge.outputs[0], mix2.inputs[7])
    L(mix2.outputs[2], em.inputs["Color"])
    L(em.outputs[0], out.inputs["Surface"])
    return m


def back_lattice_mat():
    m = bpy.data.materials.get("Studio_BackLattice")
    if m:
        return m
    m = bpy.data.materials.new("Studio_BackLattice")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    L = nt.links.new
    out = N("ShaderNodeOutputMaterial")
    em = N("ShaderNodeEmission")
    tc = N("ShaderNodeTexCoord")
    sep = N("ShaderNodeSeparateXYZ")
    L(tc.outputs["Object"], sep.inputs[0])
    d = 34 * PX
    lw = 4 * 1.414 * PX / d
    lines = []
    for sign in (1, -1):
        mul = N("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = sign
        L(sep.outputs[1], mul.inputs[0])
        add = N("ShaderNodeMath"); add.operation = "ADD"; L(sep.outputs[0], add.inputs[0]); L(mul.outputs[0], add.inputs[1])
        div = N("ShaderNodeMath"); div.operation = "DIVIDE"; div.inputs[1].default_value = d; L(add.outputs[0], div.inputs[0])
        fr = N("ShaderNodeMath"); fr.operation = "FRACT"; L(div.outputs[0], fr.inputs[0])
        lt = N("ShaderNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = lw; L(fr.outputs[0], lt.inputs[0])
        lines.append(lt)
    mx = N("ShaderNodeMath"); mx.operation = "MAXIMUM"; L(lines[0].outputs[0], mx.inputs[0]); L(lines[1].outputs[0], mx.inputs[1])
    fac = N("ShaderNodeMath"); fac.operation = "MULTIPLY"; fac.inputs[1].default_value = 0.45; L(mx.outputs[0], fac.inputs[0])
    mix = N("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs[6].default_value = hexc("#b52e20")
    mix.inputs[7].default_value = hexc(PAPER)
    L(fac.outputs[0], mix.inputs["Factor"])
    L(mix.outputs[2], em.inputs["Color"])
    L(em.outputs[0], out.inputs["Surface"])
    return m


def clear(coll):
    for o in list(coll.objects):
        data = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if data and data.users == 0:
            if isinstance(data, bpy.types.Mesh):
                bpy.data.meshes.remove(data)
            elif isinstance(data, bpy.types.Curve):
                bpy.data.curves.remove(data)


# Frame geometry in mockup px (card 512 x 717): a bold black band, then a thin black hairline inside it.
FRAME_INSET, FRAME_W, FRAME_R = 24, 13, 26
LINE_INSET, LINE_W, LINE_R = 47, 2.6, 14
MARK_GOLD = "#d9a441"  # figure marks, as in src/ui/Card.svelte


def band(name, coll, inset, width, radius, mat, z):
    """Rounded-rect line whose outer edge sits `inset` px from the card edge."""
    w, h = 1 - 2 * inset * PX, 1.4 - 2 * inset * PX
    lw = width * PX
    outer = rrect_pts(w, h, radius * PX, 10)
    inner = rrect_pts(w - 2 * lw, h - 2 * lw, max(radius * PX - lw, 0.002), 10)
    o = obj_from_mesh(name, ring_mesh(name, outer, inner, z), coll)
    o.data.materials.append(mat)
    return o


def frame(coll, ink, pinta_n, paper_m):
    band("frame", coll, FRAME_INSET, FRAME_W, FRAME_R, ink, 0.001)
    band("frame2", coll, LINE_INSET, LINE_W, LINE_R, ink, 0.001)
    # small black studs in the hairline corners: a fileteado-style finish that gives the black weight
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = P(256 + sx * (256 - 62), 358.5 + sy * (358.5 - 62))
            pts = [(cx + 6 * PX * math.cos(a), cy + 6 * PX * math.sin(a)) for a in [2 * math.pi * k / 24 for k in range(24)]]
            obj_from_mesh("stud", mesh_from_polys("stud", [pts], 0.001), coll).data.materials.append(ink)
    # pintas: gaps in the bold frame that tell the suit apart (none for oros)
    for i in range(1, pinta_n + 1):
        x = 512 * i / (pinta_n + 1)
        for yc in (FRAME_INSET + FRAME_W / 2, 717 - FRAME_INSET - FRAME_W / 2):
            cx, cy = P(x, yc)
            gw, gh = 36 * PX, (FRAME_W + 4) * PX
            pts = [(cx - gw / 2, cy - gh / 2), (cx + gw / 2, cy - gh / 2), (cx + gw / 2, cy + gh / 2), (cx - gw / 2, cy + gh / 2)]
            obj_from_mesh("pinta", mesh_from_polys("pinta", [pts], 0.002), coll).data.materials.append(paper_m)


def centre_obj(o, x, y):
    """Moves a text/curve object so its evaluated bounding box is centred on (x, y)."""
    bpy.context.view_layer.update()
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    bb = [o.matrix_world @ Vector(c) for c in ev.bound_box]
    cx = (min(v.x for v in bb) + max(v.x for v in bb)) / 2
    cy = (min(v.y for v in bb) + max(v.y for v in bb)) / 2
    o.location.x += x - cx
    o.location.y += y - cy
    return o


def rombo(coll, x, y, r, fill, ink):
    """Figure mark: a small gold diamond with a black outline."""
    d = lambda rr, z: mesh_from_polys("rombo", [[(x, y - rr), (x + rr * 0.86, y), (x, y + rr), (x - rr * 0.86, y)]], z)
    obj_from_mesh("rombo_ink", d(r, 0.003), coll).data.materials.append(ink)
    obj_from_mesh("rombo", d(r - 4.5 * PX, 0.004), coll).data.materials.append(fill)


def build_face(coll, v, s):
    ink = emit_mat("Studio_Ink", INK)
    paper_flat = emit_mat("Studio_PaperFlat", "#f6eedb")
    paper = obj_from_mesh("paper", mesh_from_polys("paper", [[(-0.5, -0.7), (0.5, -0.7), (0.5, 0.7), (-0.5, 0.7)]]), coll)
    paper.data.materials.append(paper_mat())
    if s == "comodin":
        frame(coll, ink, 0, paper_flat)
        red = emit_mat("Studio_Copa", SUIT_COLOR["copa"])
        import_icon("comodin", coll, 0.62, 0, 0.08, 0.003, red)
        text_obj("label", "COMODÍN", coll, 0.11, 0, -0.43, 0.003, ink, spacing=1.05)
        for rot, (x, y) in ((0, P(84, 112)), (math.pi, P(512 - 84, 717 - 112))):
            import_icon("comodin", coll, 0.1, x, y, 0.003, red, rot=rot)
        return
    col = emit_mat("Studio_" + s, SUIT_COLOR[s])
    frame(coll, ink, PINTAS[s], paper_mat())
    # the number owns the centre; no suit emblem and no figure name under it
    figure = v >= 10
    big = 330 if figure else 430
    ny = 388 if figure else 358.5
    centre_obj(text_obj("value", str(v), coll, big * PX, 0, 0, 0.003, ink), *P(256, ny))
    if figure:
        gold = emit_mat("Studio_MarkGold", MARK_GOLD)
        if v == 12:
            outline = import_icon("corona", coll, 132 * PX, *P(256, 196), 0.003, ink, name="corona_ink")
            outline.data.offset = 4.0 * PX / outline.scale.x  # grow the black copy into an outline
            import_icon("corona", coll, 132 * PX, *P(256, 196), 0.004, gold, name="corona")
        elif v == 11:
            rombo(coll, *P(256 - 24, 196), 21 * PX, gold, ink)
            rombo(coll, *P(256 + 24, 196), 21 * PX, gold, ink)
        else:
            rombo(coll, *P(256, 196), 23 * PX, gold, ink)
    for rot, sign in ((0, 1), (math.pi, -1)):
        nx, ny2 = P(86, 104)
        sx, sy = P(86, 168)
        if sign < 0:
            nx, ny2, sx, sy = -nx, -ny2, -sx, -sy
        t = text_obj("idx", str(v), coll, 68 * PX, nx, ny2, 0.003, ink)
        t.rotation_euler.z = rot
        import_icon(s, coll, 52 * PX, sx, sy, 0.003, col, rot=rot)


def build_back(coll):
    ink = emit_mat("Studio_Ink", INK)
    paper = obj_from_mesh("paper", mesh_from_polys("paper", [[(-0.5, -0.7), (0.5, -0.7), (0.5, 0.7), (-0.5, 0.7)]]), coll)
    paper.data.materials.append(paper_mat())
    # same bold black frame band as the faces, the red lattice fills everything inside it
    band("frame", coll, FRAME_INSET, FRAME_W, FRAME_R, ink, 0.002)
    ins = FRAME_INSET + FRAME_W - 1
    w, h = 1 - 2 * ins * PX, 1.4 - 2 * ins * PX
    red = obj_from_mesh("red", mesh_from_polys("red", [rrect_pts(w, h, (FRAME_R - FRAME_W) * PX, 10)], 0.001), coll)
    red.data.materials.append(back_lattice_mat())
    pf = emit_mat("Studio_PaperFlat", "#f6eedb")
    band("frame_in", coll, ins + 14, 2.6, 10, ink, 0.002)
    w2, h2, l2 = w - 50 * PX, h - 50 * PX, 3 * PX
    obj_from_mesh("innerline", ring_mesh("innerline", rrect_pts(w2 + l2, h2 + l2, 12 * PX), rrect_pts(w2 - l2, h2 - l2, 12 * PX - l2), 0.002), coll).data.materials.append(pf)
    circ = lambda r, n=96: [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    obj_from_mesh("medal_ink", mesh_from_polys("medal_ink", [circ(104 * PX)], 0.003), coll).data.materials.append(ink)
    obj_from_mesh("medal", mesh_from_polys("medal", [circ(97 * PX)], 0.004), coll).data.materials.append(paper_mat())
    obj_from_mesh("medal_ring", ring_mesh("medal_ring", circ(84 * PX), circ(81 * PX), 0.005), coll).data.materials.append(ink)
    import_icon("oro", coll, 118 * PX, 0, 0, 0.006, emit_mat("Studio_oro", SUIT_COLOR["oro"]))
    for sgn in (1, -1):
        text_obj("chin", "CHIN", coll, 46 * PX, 0, sgn * 0.42, 0.006, pf, spacing=1.2).rotation_euler.z = 0 if sgn > 0 else math.pi


def render_all(cards):
    sc = studio()
    coll = bpy.data.collections.get("FaceStudioContent") or bpy.data.collections.new("FaceStudioContent")
    if coll.name not in sc.collection.children:
        sc.collection.children.link(coll)
    win = bpy.context.window
    prev = win.scene
    win.scene = sc
    done = []
    try:
        for key in cards:
            clear(coll)
            if key == "back":
                build_back(coll)
            elif key == "comodin":
                build_face(coll, 0, "comodin")
            else:
                s, v = key.split("_")
                build_face(coll, int(v), s)
            sc.render.filepath = os.path.join(OUT, key + ".png")
            bpy.ops.render.render(write_still=True, scene=sc.name)
            done.append(sc.render.filepath)
    finally:
        win.scene = prev
    return done
