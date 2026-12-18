"""Renders the Spanish-deck card faces and the card back into textures/cards/*.png.
A dedicated 'FaceStudio' scene with emission-only flat artwork and an ortho camera is used,
so the result is a plain bitmap texture (glTF friendly)."""
import bpy, math, os
exec(open(r"C:\workspace\projects\CHIN\blender\scripts\common.py", encoding="utf8").read())

OUT = os.path.join(TEX, "cards")
os.makedirs(OUT, exist_ok=True)
PX = 1 / 512.0  # mockup pixel -> card unit (card is 1 x 1.4)
# Texture naming scheme (1024 x 1434 px PNG, RGB): "<suit>_<value two digits>.png" for the 48 numbered cards
# (oro_01 ... basto_12), plus "comodin.png" and one back per Baraja: "back_1.png" (red, diamond lattice),
# "back_2.png" (blue, diagonal stripes), "back_3.png" (aubergine violet, small squares). face_key() builds the key.
SUITS = ("oro", "copa", "espada", "basto")


def face_key(suit, value):
    return f"{suit}_{value:02d}"


# One back per Baraja of a Partida (1 to 3): lattice colour and pattern, so they differ without relying on colour.
BACKS = {"back_1": ("#b52e20", "diamonds"), "back_2": ("#22528f", "stripes"), "back_3": ("#5e2b63", "squares")}
ALL_FACES = [face_key(s, v) for s in SUITS for v in range(1, 13)] + ["comodin"] + list(BACKS)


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


def back_lattice_mat(key):
    """Back field: the Baraja's colour with a lighter pattern over it (diamond lattice, diagonal stripes or
    small squares). Rebuilt on every call so tweaks show up."""
    color, pattern = BACKS[key]
    name = "Studio_BackLattice_" + key
    old = bpy.data.materials.get(name)
    if old:
        bpy.data.materials.remove(old)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    L = nt.links.new

    def math_node(op, a, b=None):
        n = N("ShaderNodeMath")
        n.operation = op
        for k, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[k].default_value = v
            else:
                L(v, n.inputs[k])
        return n.outputs[0]

    out = N("ShaderNodeOutputMaterial")
    em = N("ShaderNodeEmission")
    tc = N("ShaderNodeTexCoord")
    sep = N("ShaderNodeSeparateXYZ")
    L(tc.outputs["Object"], sep.inputs[0])
    x, y = sep.outputs[0], sep.outputs[1]

    def band(u, period, width):
        """1 on a line `width` wide every `period` along u (lines centred on multiples of period)."""
        f = math_node("FRACT", math_node("DIVIDE", math_node("ADD", u, width / 2), period))
        return math_node("LESS_THAN", f, width / period)

    if pattern == "diamonds":
        d, w = 34 * PX, 4 * 1.414 * PX
        a = band(math_node("ADD", x, y), d, w)
        b = band(math_node("SUBTRACT", x, y), d, w)
        mask = math_node("MAXIMUM", a, b)
        strength = 0.45
    elif pattern == "stripes":
        d, w = 22 * PX, 7 * 1.414 * PX
        mask = band(math_node("SUBTRACT", x, y), d, w)
        strength = 0.4
    else:  # small squares on a grid, in rows offset like brickwork so it never reads as a plaid
        d, sq = 28 * PX, 12 * PX
        row = math_node("FLOOR", math_node("DIVIDE", math_node("ADD", y, sq / 2), d))
        xs = math_node("ADD", x, math_node("MULTIPLY", row, d / 2))
        mask = math_node("MULTIPLY", band(xs, d, sq), band(y, d, sq))
        strength = 0.5
    fac = math_node("MULTIPLY", mask, strength)
    mix = N("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs[6].default_value = hexc(color)
    mix.inputs[7].default_value = hexc(PAPER)
    L(fac, mix.inputs["Factor"])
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
    m = o.matrix_world if o.parent else o.matrix_basis  # see world_bbox()
    bb = [m @ Vector(c) for c in ev.bound_box]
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


# Centre number sizes (text size in mockup px): one digit, and the two-digit figures under their mark.
NUM_SIZE, FIG_SIZE = 520, 370
# Corner index: number centre (mockup px from the top-left), number size, suit icon size, and the gap between
# the number's ink and the icon's ink, so the pair stays tight whatever the icon's shape.
IDX_X, IDX_NUM_Y, IDX_NUM, IDX_ICON, IDX_GAP = 84, 104, 66, 44, 7


def world_bbox(o):
    bpy.context.view_layer.update()
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    # matrix_basis, not matrix_world: a freshly created object's world matrix is only refreshed for the scene
    # in the window, and these objects have no parent
    bb = [o.matrix_basis @ Vector(c) for c in ev.bound_box]
    return min(v.x for v in bb), min(v.y for v in bb), max(v.x for v in bb), max(v.y for v in bb)


def corner_index(coll, label, size, mat_ink, icon_key, icon_mat, icon_size):
    """The small number with its suit icon right under it, top-left and (turned) bottom-right. Both are centred
    on their ink bounding box, so one- and two-digit values line up on the same axis, and the icon hangs a
    fixed gap under the number."""
    for rot, sign in ((0, 1), (math.pi, -1)):
        nx, ny = P(IDX_X, IDX_NUM_Y)
        if sign < 0:
            nx, ny = -nx, -ny
        t = centre_obj(text_obj("idx", label, coll, size * PX, 0, 0, 0.003, mat_ink, rot=rot), nx, ny)
        tb = world_bbox(t)
        # the icon's height from its raw curve bounds (an evaluated bound box of a fresh import can be stale here)
        ic = import_icon(icon_key, coll, icon_size * PX, nx, ny, 0.003, icon_mat, rot=rot)
        raw = [Vector(c) for c in ic.bound_box]
        w = max(v.x for v in raw) - min(v.x for v in raw)
        h = max(v.y for v in raw) - min(v.y for v in raw)
        half = icon_size * PX * h / max(w, h) / 2
        iy = tb[1] - IDX_GAP * PX - half if sign > 0 else tb[3] + IDX_GAP * PX + half
        ic.location.y += iy - ny


def build_face(coll, v, s):
    ink = emit_mat("Studio_Ink", INK)
    paper_flat = emit_mat("Studio_PaperFlat", "#f6eedb")
    paper = obj_from_mesh("paper", mesh_from_polys("paper", [[(-0.5, -0.7), (0.5, -0.7), (0.5, 0.7), (-0.5, 0.7)]]), coll)
    paper.data.materials.append(paper_mat())
    if s == "comodin":
        # no word: the jester alone fills the centre, with its small copies in the corners
        frame(coll, ink, 0, paper_flat)
        red = emit_mat("Studio_Copa", SUIT_COLOR["copa"])
        import_icon("comodin", coll, 0.7, 0, 0.0, 0.003, red)
        for rot, (x, y) in ((0, P(IDX_X, 116)), (math.pi, P(512 - IDX_X, 717 - 116))):
            import_icon("comodin", coll, 0.1, x, y, 0.003, red, rot=rot)
        return
    col = emit_mat("Studio_" + s, SUIT_COLOR[s])
    frame(coll, ink, PINTAS[s], paper_mat())
    # the number owns the centre; no suit emblem and no figure name under it
    figure = v >= 10
    big = FIG_SIZE if figure else NUM_SIZE
    ny = 400 if figure else 358.5
    centre_obj(text_obj("value", str(v), coll, big * PX, 0, 0, 0.003, ink), *P(256, ny))
    if figure:
        # small mark above the number, clearly secondary to it
        gold = emit_mat("Studio_MarkGold", MARK_GOLD)
        my = 232
        if v == 12:
            outline = import_icon("corona", coll, 76 * PX, *P(256, my), 0.003, ink, name="corona_ink")
            outline.data.offset = 3.0 * PX / outline.scale.x  # grow the black copy into an outline
            import_icon("corona", coll, 76 * PX, *P(256, my), 0.004, gold, name="corona")
        elif v == 11:
            rombo(coll, *P(256 - 18, my), 15 * PX, gold, ink)
            rombo(coll, *P(256 + 18, my), 15 * PX, gold, ink)
        else:
            rombo(coll, *P(256, my), 16 * PX, gold, ink)
    corner_index(coll, str(v), IDX_NUM, ink, s, col, IDX_ICON)


def chin_logo(coll, z=0.004):
    """The CHIN button seen from above, flat for print: black body with a brass collar, yellow enamel field,
    red filete line and cream CHIN lettering with a black outline. Same outline and proportions as
    build_chin_button() in table.py (button units, CHIN_HEX / CHIN_RED)."""
    S = 1.4 * PX  # card units per button unit
    hexr = rounded_poly(CHIN_HEX, 7, 5)
    red_line = rounded_poly(CHIN_RED, 3, 3)
    sc = lambda pts: [(x * S, y * S) for x, y in pts]
    lay = [
        ("logo_edge", offset_poly(hexr, -14), None, INK),
        ("logo_collar", offset_poly(hexr, -11.5), offset_poly(hexr, -6), "#d3a24a"),
        ("logo_body", offset_poly(hexr, -6), None, INK),
        ("logo_field", offset_poly(hexr, 3), None, "#f2b705"),
        ("logo_filete", offset_poly(red_line, -2.4), offset_poly(red_line, 2.4), "#cf3a2b"),
    ]
    for k, (name, outer, inner, color) in enumerate(lay):
        zz = z + k * 0.0005
        me = ring_mesh(name, sc(outer), sc(inner), zz) if inner else mesh_from_polys(name, [sc(outer)], zz)
        obj_from_mesh(name, me, coll).data.materials.append(emit_mat("Studio_Logo_" + color.strip("#"), color))
    font = r"C:\Windows\Fonts\BOOKOSBI.TTF"
    zz = z + len(lay) * 0.0005
    ol = text_obj("logo_letters_ink", "CHIN", coll, 74 * S, 0, 0, zz, emit_mat("Studio_Ink", INK), font=font, spacing=1.04)
    ol.data.offset = 3.2 * S
    tx = text_obj("logo_letters", "CHIN", coll, 74 * S, 0, 0, zz + 0.0005, emit_mat("Studio_Logo_cream", "#fbf3df"), font=font, spacing=1.04)
    centre_obj(ol, 0, 1.5 * S)
    tx.location.x, tx.location.y = ol.location.x, ol.location.y


def build_back(coll, key="back_1"):
    """Black outer frame, the Baraja's coloured lattice inside it, and the CHIN logo in the middle."""
    ink = emit_mat("Studio_Ink", INK)
    paper = obj_from_mesh("paper", mesh_from_polys("paper", [[(-0.5, -0.7), (0.5, -0.7), (0.5, 0.7), (-0.5, 0.7)]]), coll)
    paper.data.materials.append(paper_mat())
    band("frame", coll, FRAME_INSET, FRAME_W, FRAME_R, ink, 0.002)
    ins = FRAME_INSET + FRAME_W - 1
    w, h = 1 - 2 * ins * PX, 1.4 - 2 * ins * PX
    field = obj_from_mesh("field", mesh_from_polys("field", [rrect_pts(w, h, (FRAME_R - FRAME_W) * PX, 10)], 0.001), coll)
    field.data.materials.append(back_lattice_mat(key))
    chin_logo(coll)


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
            if key in BACKS:
                build_back(coll, key)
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
