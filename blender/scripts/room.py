"""Tavern background (almacén y bar) placed inside the Cam_Game / Cam_FX frames.
From the game camera only a band about z -2.5..2.5 at y~11.5 is visible above the table's far edge,
so the shelving, sign, lamps and chalkboard are packed into that band."""
import bpy, math, random
from mathutils import Vector

WALL_Y = 12.2


def _bottle(R, name, x, y, z, rnd, kind):
    if kind == "wine":
        h, r = rnd.uniform(1.5, 1.9), rnd.uniform(0.2, 0.25)
        prof = [(0, 0), (r, 0), (r, h * 0.62), (r * 0.5, h * 0.76), (r * 0.36, h * 0.82), (r * 0.36, h), (0, h)]
        tint = rnd.choice(["#1c3b22", "#2b1208", "#14261d", "#3a0d0a"])
    elif kind == "fernet":
        h, r = rnd.uniform(1.7, 2.0), 0.25
        prof = [(0, 0), (r, 0), (r, h * 0.7), (r * 0.42, h * 0.85), (r * 0.3, h), (0, h)]
        tint = "#120a05"
    elif kind == "aperitif":
        h, r = rnd.uniform(1.3, 1.6), rnd.uniform(0.24, 0.3)
        prof = [(0, 0), (r, 0), (r * 1.02, h * 0.55), (r * 0.5, h * 0.72), (r * 0.32, h * 0.8), (r * 0.32, h), (0, h)]
        tint = rnd.choice(["#a3240f", "#c0661a", "#7a4a12", "#b8952a"])
    else:  # jar
        h, r = rnd.uniform(0.8, 1.1), rnd.uniform(0.3, 0.36)
        prof = [(0, 0), (r, 0), (r, h * 0.85), (r * 0.85, h * 0.92), (r * 0.85, h), (0, h)]
        tint = rnd.choice(["#d9c9a0", "#c9b27a"])
    mname = "Glass_Bottle_" + tint
    m = bpy.data.materials.get(mname) or mat_simple(mname, tint, rough=0.05, Transmission_Weight=0.85, IOR=1.5)
    bt = lathe(name, R, prof, 20, m)
    bt.location = (x, y, z)
    # paper label band
    if kind != "jar" and rnd.random() < 0.85:
        lab_col = rnd.choice(["#efe3c4", "#e8d9b0", "#c23324", "#efe3c4"])
        lm = bpy.data.materials.get("Label_" + lab_col) or mat_simple("Label_" + lab_col, lab_col, rough=0.7)
        lh0, lh1 = h * 0.22, h * 0.48
        rr = prof[1][0] * 1.015
        lb = lathe(name + "_Label", R, [(rr, lh0), (rr, lh1)], 20, lm)
        lb.location = (x, y, z)
    if kind == "jar":
        lid = lathe(name + "_Lid", R, [(0, h), (prof[1][0] * 0.9, h), (prof[1][0] * 0.9, h + 0.12), (0, h + 0.12)], 20,
                    bpy.data.materials.get("Metal_Brass") or mat_worn_metal("Metal_Brass"))
        lid.location = (x, y, z)
    return h


def build_room():
    R = get_coll("Background", get_coll("Props"))
    for o in list(R.all_objects):
        bpy.data.objects.remove(o, do_unlink=True)
    rnd = random.Random(21)
    FZ = -11.0
    # --- shell ---
    plaster = new_mat("Wall_Plaster")
    b = NB(plaster)
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=0.5, Detail=10.0)
    col = b.ramp(nz.outputs["Fac"], [(0.3, hexc("#5a3a22")), (0.7, hexc("#a87b4c"))])
    b.bsdf(Base_Color=col, Roughness=0.9, Normal=b.n("ShaderNodeBump", Strength=0.3, Height=nz.outputs["Fac"]).outputs[0])
    box("Floor", R, (90, 60, 0.2), (0, 10, FZ - 0.1), mat_floor())
    box("BackWall", R, (90, 0.3, 40), (0, WALL_Y + 0.15, FZ + 20), plaster)
    # --- estantería: shelves full of bottles, jars and glassware ---
    shelf_wood = mat_wood("Wood_Shelf", dark="#160b05", light="#4a2c18", scale=2.5)
    shelf_y = WALL_Y - 0.6
    shelves = [-5.0, -2.6, -0.2, 2.2]
    x0, x1 = -24.0, 22.0
    for k, z in enumerate(shelves):
        box(f"Shelf_{k}", R, (x1 - x0, 1.2, 0.16), ((x0 + x1) / 2, shelf_y, z - 0.08), shelf_wood, bevel=0.03)
    for x in range(int(x0), int(x1) + 1, 6):
        box("Shelf_Upright", R, (0.22, 1.2, 12.0), (x, shelf_y, -1.0), shelf_wood, bevel=0.03)
    glass_m = bpy.data.materials.get("Glass_Clear") or mat_glass("Glass_Clear", tint="#f2f2ee")
    for k, z in enumerate(shelves[:-1]):
        x = x0 + 0.5
        while x < x1 - 0.5:
            if abs((x - x0) % 6) < 0.35:  # skip the uprights
                x += 0.4
                continue
            kind = rnd.choices(["wine", "fernet", "aperitif", "jar", "glasses"], [4, 2, 3, 1.5, 1.5])[0]
            y = shelf_y + rnd.uniform(-0.25, 0.25)
            if kind == "glasses":
                for g in range(3):
                    gl = lathe(f"Shelf_Glass_{k}", R, [(0, 0), (0.17, 0), (0.2, 0.55), (0.18, 0.55), (0.15, 0.05), (0, 0.05)], 16, glass_m)
                    gl.location = (x + g * 0.42, y, z)
                x += 1.4
                continue
            _bottle(R, f"Shelf_Bottle_{k}", x, y, z, rnd, kind)
            x += rnd.uniform(0.55, 0.8)
    # warm light washing each shelf (period strip-lamp feel), hidden under the board above
    for k, z in enumerate(shelves[1:]):
        d = bpy.data.lights.new(f"Shelf_Light_{k}", "AREA")
        d.shape = "RECTANGLE"
        d.size, d.size_y = (x1 - x0), 0.5
        d.energy = 1000
        d.color = (1.0, 0.68, 0.38)
        o = bpy.data.objects.new(f"Shelf_Light_{k}", d)
        R.objects.link(o)
        o.location = ((x0 + x1) / 2, shelf_y + 0.1, z - 0.25)
        o.rotation_euler = (math.radians(-18), 0, 0)
    # --- enamel sign ALMACÉN Y BAR, hung in front of the top shelf ---
    sign = box("WallSign", R, (7.4, 0.12, 1.0), (1.5, WALL_Y - 1.35, 1.85), mat_enamel("Enamel_SignRed", "#8e1f16", crackle=False), bevel=0.06)
    trim = box("WallSign_Trim", R, (7.6, 0.08, 1.16), (1.5, WALL_Y - 1.3, 1.85), bpy.data.materials.get("Metal_Brass") or mat_worn_metal("Metal_Brass"), bevel=0.04)
    txt = text_obj("WallSign_Text", "ALMACÉN Y BAR", R, 0.62, 1.5, WALL_Y - 1.42, 1.83, mat_simple("Enamel_SignCream", "#efe3c4", rough=0.3, coat=1.0, Emission_Color=hexc("#efe3c4"), Emission_Strength=0.6), spacing=1.1)
    txt.rotation_euler = (math.radians(90), 0, 0)
    txt.data.extrude = 0.015
    sl = bpy.data.lights.new("WallSign_Light", "SPOT")
    sl.energy = 600
    sl.spot_size = math.radians(70)
    sl.color = (1.0, 0.8, 0.55)
    so = bpy.data.objects.new("WallSign_Light", sl)
    R.objects.link(so)
    so.location = (1.5, WALL_Y - 3.2, 3.4)
    so.rotation_euler = (Vector((1.5, WALL_Y - 1.4, 1.85)) - so.location).to_track_quat("-Z", "Y").to_euler()
    # --- wall sconces with glowing globes ---
    brass = bpy.data.materials.get("Metal_Brass") or mat_worn_metal("Metal_Brass")
    globe_m = mat_simple("Glass_SconceGlobe", "#ffe0b0", rough=0.3, Emission_Color=hexc("#ffc77a"), Emission_Strength=12.0)
    for i, x in enumerate((-9.0, 9.5, -19.5)):
        arm = box(f"Sconce_Arm_{i}", R, (0.08, 0.7, 0.08), (x, WALL_Y - 1.75, 0.9), brass, bevel=0.03)
        glob = lathe(f"Sconce_Globe_{i}", R, [(0, -0.3), (0.2, -0.26), (0.3, 0.0), (0.22, 0.26), (0.1, 0.32), (0, 0.32)], 24, globe_m)
        glob.location = (x, WALL_Y - 2.1, 1.25)
        glob.visible_shadow = False
        d = bpy.data.lights.new(f"Sconce_Light_{i}", "POINT")
        d.energy = 260
        d.color = (1.0, 0.66, 0.36)
        d.shadow_soft_size = 0.3
        o = bpy.data.objects.new(f"Sconce_Light_{i}", d)
        R.objects.link(o)
        o.location = (x, WALL_Y - 2.1, 1.25)
    # --- a second hanging lamp further back, its glow visible ---
    shade_m = bpy.data.materials.get("Enamel_LampGreen") or mat_enamel("Enamel_LampGreen", "#1f4a36")
    inside = bpy.data.materials.get("Enamel_LampInside") or mat_simple("Enamel_LampInside", "#f2ead6", rough=0.3)
    for i, (x, y) in enumerate(((-12.5, 9.0), (13.5, 9.5))):
        sh = lathe(f"BackLamp_Shade_{i}", R, [(0.0, 0.75), (0.16, 0.75), (0.24, 0.6), (1.0, 0.04), (1.04, 0.0)], 40, shade_m)
        sol = sh.modifiers.new("Solidify", "SOLIDIFY")
        sol.thickness = 0.03
        sh.data.materials.append(inside)
        sol.material_offset = 1
        sh.location = (x, y, 1.9)
        bulb = lathe(f"BackLamp_Bulb_{i}", R, [(0, 0.45), (0.1, 0.4), (0.16, 0.28), (0.13, 0.15), (0, 0.1)], 16,
                     bpy.data.materials.get("Bulb_Emission") or mat_simple("Bulb_Emission", "#ffe2a8", Emission_Color=hexc("#ffcf88"), Emission_Strength=30.0))
        bulb.location = (x, y, 1.9)
        bulb.visible_shadow = False
        cord = box(f"BackLamp_Cord_{i}", R, (0.03, 0.03, 14), (x, y, 1.9 + 0.75 + 7), mat_simple("Cord_Black", "#111111", rough=0.6))
        d = bpy.data.lights.new(f"BackLamp_Light_{i}", "SPOT")
        d.energy = 1800
        d.spot_size = math.radians(110)
        d.spot_blend = 0.7
        d.color = (1.0, 0.74, 0.45)
        o = bpy.data.objects.new(f"BackLamp_Light_{i}", d)
        R.objects.link(o)
        o.location = (x, y, 2.15)
    # --- chalkboard menu leaning on the shelves (right) ---
    chalk_wood = mat_wood("Wood_ChalkFrame", dark="#1a0d06", light="#4a2c18", scale=3.0)
    cb = bpy.data.objects.new("Chalkboard", None)
    R.objects.link(cb)
    cb.location = (16.5, WALL_Y - 1.4, -2.6)
    cb.rotation_euler = (math.radians(-8), 0, math.radians(-10))
    box("Chalkboard_Frame", R, (4.6, 0.16, 4.8), (0, 0, 2.4), chalk_wood, bevel=0.05).parent = cb
    board = new_mat("Chalkboard_Slate")
    b = NB(board)
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=3.0, Detail=8.0)
    b.bsdf(Base_Color=b.ramp(nz.outputs["Fac"], [(0.3, hexc("#141a16")), (0.7, hexc("#2c3530"))]), Roughness=0.95)
    box("Chalkboard_Slate", R, (4.1, 0.05, 4.3), (0, -0.07, 2.4), board).parent = cb
    chalk = mat_simple("Chalk", "#e8e4d8", rough=0.95)
    for j, (line, size) in enumerate((("HOY", 0.55), ("Vermú con soda", 0.36), ("Picada", 0.36), ("Fernet", 0.36), ("Tortilla", 0.36))):
        t = text_obj(f"Chalkboard_Text_{j}", line, R, size, 0, -0.11, 3.9 - j * 0.68, chalk, font=r"C:\Windows\Fonts\georgiai.ttf")
        t.rotation_euler = (math.radians(90), 0, 0)
        t.parent = cb
    # --- framed old photograph on the left wall section (seen by Cam_FX) ---
    ph = bpy.data.objects.new("FramedPhoto", None)
    R.objects.link(ph)
    ph.location = (-15.0, WALL_Y - 1.3, 0.6)
    box("FramedPhoto_Frame", R, (2.2, 0.1, 1.7), (0, 0, 0), chalk_wood, bevel=0.04).parent = ph
    sep = new_mat("Photo_Sepia")
    b = NB(sep)
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=2.5, Detail=12.0, Distortion=1.5)
    b.bsdf(Base_Color=b.ramp(nz.outputs["Fac"], [(0.25, hexc("#3b2a18")), (0.75, hexc("#c9a774"))]), Roughness=0.4, Coat_Weight=0.5)
    box("FramedPhoto_Print", R, (1.8, 0.04, 1.3), (0, -0.06, 0), sep).parent = ph
    # --- opponent's bentwood chair, just behind the far edge of the table ---
    bent = mat_wood("Wood_Bentwood", dark="#1a0c05", light="#4f2c17", scale=2.0)
    ch = bpy.data.objects.new("OpponentChair", None)
    R.objects.link(ch)
    ch.location = (0.3, 9.0, 0)
    seat = lathe("Chair_Seat", R, [(0, -4.3), (1.9, -4.3), (2.0, -4.15), (1.95, -4.0), (0, -4.0)], 40, bent)
    seat.parent = ch
    for a in (40, 140, 220, 320):
        rr = math.radians(a)
        leg = box("Chair_Leg", R, (0.22, 0.22, 6.9), (1.5 * math.cos(rr), 1.5 * math.sin(rr), FZ + 3.45), bent, bevel=0.08)
        leg.parent = ch
    def hoop(name, rx, ry, top, depth, n):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = depth
        cu.bevel_resolution = 3
        sp = cu.splines.new("POLY")
        pts = [(rx * math.cos(math.pi * i / n), 1.2 + ry * math.sin(math.pi * i / n),
                -4.0 + top * math.sin(math.pi * i / n) ** 0.4 if i not in (0, n) else -4.0) for i in range(n + 1)]
        sp.points.add(len(pts) - 1)
        for p, (x, y, z) in zip(sp.points, pts):
            p.co = (x, y, z, 1)
        o = bpy.data.objects.new(name, cu)
        R.objects.link(o)
        o.parent = ch
        cu.materials.append(bent)
        return o
    hoop("Chair_Back", 1.5, 0.35, 5.0, 0.13, 24)
    hoop("Chair_BackInner", 0.9, 0.3, 3.6, 0.09, 16)
    return R
