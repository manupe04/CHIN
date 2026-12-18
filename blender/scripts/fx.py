"""Power-up activation FX: one reusable rig builder with a variant per type.
Frame ranges (scene frames): Ataque 1-36, Defensa 41-76, Ventaja 81-116."""
import bpy, math, random
from mathutils import Vector

FX_RANGES = {"ataque": (1, 36), "defensa": (41, 76), "ventaja": (81, 116)}
FX_COLORS = {"ataque": ("#ff4a1c", "#ffc070"), "defensa": ("#56b4ff", "#cfeaff"), "ventaja": ("#ffc93a", "#fff1c0")}
FX_TARGET = {"ataque": "PU_Near_estocada", "defensa": "PU_Near_escudo", "ventaja": "PU_Near_ojo"}


def mat_fx_radial(name, color, strength=6.0, mode="disc"):
    """Emission + transparency. mode 'disc': radial falloff on a flat disc; 'fresnel': edges glow (bubble);
    'vgrad': fades out towards +Z (beam). Alpha is multiplied by the keyable FXAlpha value node."""
    m = new_mat(name)
    b = NB(m)
    val = b.n("ShaderNodeValue")
    val.name = val.label = "FXAlpha"
    val.outputs[0].default_value = 1.0
    tc = b.n("ShaderNodeTexCoord")
    if mode == "disc":
        g = b.n("ShaderNodeTexGradient", _gradient_type="SPHERICAL", Vector=tc.outputs["Object"])
        shape = b.math("POWER", g.outputs["Fac"], 1.6)
    elif mode == "fresnel":
        lw = b.n("ShaderNodeLayerWeight", Blend=0.35)
        shape = b.math("POWER", lw.outputs["Facing"], 2.0)
    elif mode == "vgrad":
        sep = b.n("ShaderNodeSeparateXYZ", Vector=tc.outputs["Generated"])
        shape = b.math("POWER", b.math("SUBTRACT", 1.0, sep.outputs[2], clamp=True), 1.5)
    else:
        shape = 1.0
    a = b.math("MULTIPLY", shape, val.outputs[0], clamp=True)
    em = b.n("ShaderNodeEmission", Color=hexc(color), Strength=strength)
    tr = b.n("ShaderNodeBsdfTransparent")
    mx = b.n("ShaderNodeMixShader")
    b.set(mx, 0, a)
    b.nt.links.new(tr.outputs[0], mx.inputs[1])
    b.nt.links.new(em.outputs[0], mx.inputs[2])
    b.nt.links.new(mx.outputs[0], b.out.inputs["Surface"])
    m.surface_render_method = "BLENDED"
    m.use_backface_culling = False
    try:
        m.use_transparency_overlap = True
    except Exception:
        pass
    return m


def key_alpha(m, frame, value, interp="BEZIER"):
    s = m.node_tree.nodes["FXAlpha"].outputs[0]
    s.default_value = value
    s.keyframe_insert("default_value", frame=frame)


def key(o, path, frame, value, index=-1):
    setattr(o, path, value)
    o.keyframe_insert(path, frame=frame, index=index)


def key_visibility(o, f0, f1):
    for f, hide in ((f0 - 1, True), (f0, False), (f1 + 1, True)):
        o.hide_render = hide
        o.hide_viewport = hide
        o.keyframe_insert("hide_render", frame=f)
        o.keyframe_insert("hide_viewport", frame=f)
    if f0 - 1 < 0:
        pass


def set_constant(o):
    ad = o.animation_data
    if not ad or not ad.action:
        return
    for fc in fcurves_of(ad.action):
        if fc.data_path in ("hide_render", "hide_viewport"):
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"


def fcurves_of(action):
    """Blender 5 layered actions keep fcurves in channelbags."""
    out = []
    if hasattr(action, "fcurves") and len(getattr(action, "fcurves", [])):
        return list(action.fcurves)
    for layer in getattr(action, "layers", []):
        for strip in layer.strips:
            for cb in getattr(strip, "channelbags", []):
                out.extend(cb.fcurves)
    return out


def ease_all(o, kind="BEZIER"):
    ad = o.animation_data
    if not ad or not ad.action:
        return
    for fc in fcurves_of(ad.action):
        if fc.data_path.startswith("hide"):
            continue
        for kp in fc.keyframe_points:
            kp.interpolation = kind
            kp.easing = "AUTO"


def fx_obj(name, me_or_none, coll, parent, mat=None):
    o = bpy.data.objects.new(name, me_or_none)
    coll.objects.link(o)
    o.parent = parent
    if mat and me_or_none is not None:
        me_or_none.materials.append(mat)
    return o


def disc_mesh(name, r=1.0, n=48):
    return mesh_from_polys(name, [[(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]])


def ring_mesh_flat(name, r_out, r_in, n=64, sides=None):
    sides = sides or n
    outer = [(r_out * math.cos(2 * math.pi * i / sides + math.pi / 2), r_out * math.sin(2 * math.pi * i / sides + math.pi / 2)) for i in range(sides)]
    inner = [(r_in * math.cos(2 * math.pi * i / sides + math.pi / 2), r_in * math.sin(2 * math.pi * i / sides + math.pi / 2)) for i in range(sides)]
    return ring_mesh(name, outer, inner)


def hex_dome_meshes(name, radius=1.0, subdiv=2):
    """Dual of an icosphere (hex/pent cells), upper hemisphere only. Returns (frames_mesh, fills_mesh)."""
    import bmesh as _bm
    src = _bm.new()
    _bm.ops.create_icosphere(src, subdivisions=subdiv, radius=radius)
    src.faces.ensure_lookup_table()
    fr, fi = _bm.new(), _bm.new()
    for v in src.verts:
        if v.co.z < -0.02:
            continue
        n = v.co.normalized()
        cs = [f.calc_center_median() for f in v.link_faces]
        ref = (cs[0] - v.co).normalized()
        side = n.cross(ref)
        cs.sort(key=lambda c: math.atan2((c - v.co).dot(side), (c - v.co).dot(ref)))
        ctr = v.co.copy()
        o1 = [ctr + (c - ctr) * 0.9 for c in cs]
        o2 = [ctr + (c - ctr) * 0.74 for c in cs]
        vs1 = [fr.verts.new(p) for p in o1]
        vs2 = [fr.verts.new(p) for p in o2]
        k = len(cs)
        for i in range(k):
            j = (i + 1) % k
            fr.faces.new((vs1[i], vs1[j], vs2[j], vs2[i]))
        fi.faces.new([fi.verts.new(p) for p in o1])
    src.free()
    out = []
    for bm_, nm in ((fr, name + "Frames"), (fi, name + "Fill")):
        me = bpy.data.meshes.new(nm)
        bm_.to_mesh(me)
        bm_.free()
        out.append(me)
    return out[0], out[1]


def build_fx(kind):
    """Builds the activation rig for one type around its table piece and keys it on FX_RANGES[kind]."""
    FX = get_coll("FX")
    f0, f1 = FX_RANGES[kind]
    c1, c2 = FX_COLORS[kind]
    target = bpy.data.objects[FX_TARGET[kind]]
    K = kind.capitalize()
    base = target.location.copy()
    rnd = random.Random(11)
    root = bpy.data.objects.new(f"FX_{K}", None)
    FX.objects.link(root)
    root.location = (base.x, base.y, 0.03)
    root["fx_range"] = f"{f0}-{f1}"
    objs = []
    T = lambda t: f0 + t  # local frame -> scene frame

    # --- the piece itself: anticipation, lift, spin, settle ---
    target.animation_data_clear()
    rz0 = target.rotation_euler.z
    key(target, "location", T(0), base)
    key(target, "location", T(3), base + Vector((0, 0, -0.01)))
    key(target, "location", T(10), base + Vector((0, 0, 0.95)))
    key(target, "location", T(22), base + Vector((0, 0, 0.85)))
    key(target, "location", T(31), base + Vector((0, 0, 0.0)))
    key(target, "location", T(33), base + Vector((0, 0, 0.04)))
    key(target, "location", T(35), base)
    if kind == "ataque":  # fast spin with an aggressive tilt
        key(target, "rotation_euler", T(0), (0, 0, rz0))
        key(target, "rotation_euler", T(10), (math.radians(-25), 0, rz0 + math.radians(400)))
        key(target, "rotation_euler", T(22), (math.radians(15), 0, rz0 + math.radians(700)))
        key(target, "rotation_euler", T(31), (0, 0, rz0 + math.radians(720)))
    elif kind == "defensa":  # no spin: rises steady, swells like a raised guard
        key(target, "rotation_euler", T(0), (0, 0, rz0))
        key(target, "rotation_euler", T(10), (math.radians(68), 0, rz0))
        key(target, "rotation_euler", T(24), (math.radians(68), 0, rz0))
        key(target, "rotation_euler", T(31), (0, 0, rz0))
        key(target, "scale", T(0), (1, 1, 1))
        key(target, "scale", T(12), (1.25, 1.25, 1.25))
        key(target, "scale", T(16), (1.15, 1.15, 1.15))
        key(target, "scale", T(30), (1, 1, 1))
    else:  # ventaja: a coin-flip on its long axis
        key(target, "rotation_euler", T(0), (0, 0, rz0))
        key(target, "rotation_euler", T(22), (0, math.radians(360), rz0))
        key(target, "rotation_euler", T(31), (0, math.radians(360), rz0))
    ease_all(target)

    # --- glow pool on the felt ---
    gm = mat_fx_radial(f"FX_{K}_GlowMat", c1, 4.0, "disc")
    glow = fx_obj(f"FX_{K}_Glow", disc_mesh(f"FX_{K}_Glow", 1.0), FX, root, gm)
    glow.location.z = 0.002
    key(glow, "scale", T(0), (0.2, 0.2, 1))
    key(glow, "scale", T(10), (1.6, 1.6, 1))
    key(glow, "scale", T(30), (1.1, 1.1, 1))
    key_alpha(gm, T(0), 0.0)
    key_alpha(gm, T(9), 1.0)
    key_alpha(gm, T(24), 0.6)
    key_alpha(gm, T(35), 0.0)
    objs.append(glow)

    # --- shockwave ring (round for ataque/ventaja, hexagonal for defensa) ---
    sm = mat_fx_radial(f"FX_{K}_ShockMat", c2, 10.0, "flat")
    sides = 6 if kind == "defensa" else 64
    shock = fx_obj(f"FX_{K}_Shock", ring_mesh_flat(f"FX_{K}_Shock", 1.0, 0.9, 64, sides), FX, root, sm)
    shock.location.z = 0.01
    key(shock, "scale", T(9), (0.3, 0.3, 1))
    key(shock, "scale", T(22), (2.2 if kind == "ventaja" else 3.0,) * 2 + (1,))
    key_alpha(sm, T(9), 0.0)
    key_alpha(sm, T(10), 1.0)
    key_alpha(sm, T(22), 0.0)
    objs.append(shock)
    # second, later and smaller ring
    sm2 = mat_fx_radial(f"FX_{K}_Shock2Mat", c1, 8.0, "flat")
    shock2 = fx_obj(f"FX_{K}_Shock2", ring_mesh_flat(f"FX_{K}_Shock2", 1.0, 0.94, 64, sides), FX, root, sm2)
    shock2.location.z = 0.012
    key(shock2, "scale", T(13), (0.3, 0.3, 1))
    key(shock2, "scale", T(28), (2.2, 2.2, 1))
    key_alpha(sm2, T(13), 0.0)
    key_alpha(sm2, T(14), 1.0)
    key_alpha(sm2, T(28), 0.0)
    objs.append(shock2)

    # --- flash around the lifted piece: a sharp star burst for ataque, a soft halo for the others ---
    if kind == "ataque":
        hm = mat_fx_radial(f"FX_{K}_FlashMat", c2, 12.0, "disc")
        star = []
        for i in range(16):
            a = 2 * math.pi * i / 16
            r = 1.0 if i % 2 == 0 else 0.22
            star.append((r * math.cos(a), r * math.sin(a)))
        halo = bpy.data.objects.new(f"FX_{K}_Flash", None)
        FX.objects.link(halo)
        halo.parent = root
        halo.location.z = 0.95
        for j, rot in enumerate(((0, 0, 0), (math.pi / 2, 0, 0), (math.pi / 2, 0, math.pi / 2))):
            pl = fx_obj(f"FX_{K}_Flash{j}", mesh_from_polys(f"FX_{K}_Flash{j}", [star]), FX, halo, hm)
            pl.rotation_euler = rot
            objs.append(pl)
        key(halo, "scale", T(8), (0.1, 0.1, 0.1))
        key(halo, "scale", T(11), (1.4, 1.4, 1.4))
        key(halo, "scale", T(16), (0.3, 0.3, 0.3))
        key(halo, "rotation_euler", T(8), (0, 0, 0))
        key(halo, "rotation_euler", T(16), (0, 0, math.radians(45)))
        key_alpha(hm, T(8), 0.0)
        key_alpha(hm, T(10), 1.0)
        key_alpha(hm, T(16), 0.0)
    elif kind == "ventaja":
        # golden sunburst: tapered rays fanning out and up from the flipping fob
        hm = mat_fx_radial(f"FX_{K}_RayMat", c1, 10.0, "disc")
        halo = bpy.data.objects.new(f"FX_{K}_Rays", None)
        FX.objects.link(halo)
        halo.parent = root
        halo.location.z = 0.6
        for j in range(14):
            a = 2 * math.pi * j / 14
            w = 0.07 if j % 2 else 0.11
            ln = 0.75 if j % 2 else 1.0
            ray = fx_obj(f"FX_{K}_Ray{j:02d}", mesh_from_polys(f"FX_{K}_Ray{j:02d}", [[(-w, 0.0), (w, 0.0), (0.0, ln)]]), FX, halo, hm)
            # vertical blade, leaning outwards; the Generated Z of the blade drives the fade
            ray.rotation_mode = "ZXY"
            ray.rotation_euler = (math.radians(62), 0, a)
            objs.append(ray)
        key(halo, "scale", T(9), (0.05, 0.05, 0.05))
        key(halo, "scale", T(13), (1.4, 1.4, 1.4))
        key(halo, "scale", T(28), (1.75, 1.75, 1.75))
        key(halo, "rotation_euler", T(9), (0, 0, 0))
        key(halo, "rotation_euler", T(30), (0, 0, math.radians(40)))
        key_alpha(hm, T(9), 0.0)
        key_alpha(hm, T(12), 0.85)
        key_alpha(hm, T(22), 0.55)
        key_alpha(hm, T(30), 0.0)
    else:
        halo = None
    if halo is not None:
        objs.append(halo)

    # --- type-specific particles ---
    if kind == "ataque":
        pm = mat_fx_radial("FX_Ataque_SparkMat", "#ffcf70", 14.0, "flat")
        for i in range(16):
            a = 2 * math.pi * i / 16 + rnd.uniform(-0.15, 0.15)
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.035, depth=0.32)
            sp = bpy.context.active_object
            sp.name = f"FX_Ataque_Spark{i:02d}"
            link(sp, FX)
            sp.data.materials.append(pm)
            sp.parent = root
            d = Vector((math.cos(a), math.sin(a), 0))
            sp.rotation_euler = Vector((d.x, d.y, rnd.uniform(0.1, 0.6))).to_track_quat("Z", "Y").to_euler()
            dist = rnd.uniform(1.4, 2.4)
            key(sp, "location", T(10), Vector((0, 0, 0.95)))
            key(sp, "location", T(16), d * dist * 0.6 + Vector((0, 0, 1.25)))
            key(sp, "location", T(24), d * dist + Vector((0, 0, 0.3)))
            key(sp, "scale", T(10), (0.2, 0.2, 0.2))
            key(sp, "scale", T(12), (1.2, 1.2, 1.6))
            key(sp, "scale", T(24), (0.0, 0.0, 0.0))
            objs.append(sp)
        key_alpha(pm, T(10), 1.0)
        key_alpha(pm, T(24), 0.3)
    elif kind == "defensa":
        # a faceted shield dome made of hexagonal cells: bright cell frames + faint fresnel-only fill
        fill_m = mat_fx_radial("FX_Defensa_CellFillMat", "#3f9fff", 2.5, "fresnel")
        edge_m = mat_fx_radial("FX_Defensa_CellEdgeMat", "#bfe6ff", 9.0, "flat")
        frames, fills = hex_dome_meshes("FX_Defensa_Dome", radius=1.0)
        dome = bpy.data.objects.new("FX_Defensa_Dome", None)
        FX.objects.link(dome)
        dome.parent = root
        fo = fx_obj("FX_Defensa_DomeFill", fills, FX, dome, fill_m)
        eo = fx_obj("FX_Defensa_DomeFrames", frames, FX, dome, edge_m)
        key(dome, "scale", T(9), (0.15, 0.15, 0.1))
        key(dome, "scale", T(14), (1.55, 1.55, 1.15))
        key(dome, "scale", T(17), (1.4, 1.4, 1.05))
        key(dome, "scale", T(32), (1.45, 1.45, 1.1))
        key(dome, "rotation_euler", T(9), (0, 0, 0))
        key(dome, "rotation_euler", T(34), (0, 0, math.radians(30)))
        key_alpha(fill_m, T(9), 0.0)
        key_alpha(fill_m, T(13), 0.9)
        key_alpha(fill_m, T(28), 0.5)
        key_alpha(fill_m, T(35), 0.0)
        key_alpha(edge_m, T(9), 0.0)
        key_alpha(edge_m, T(12), 1.0)
        key_alpha(edge_m, T(15), 0.45)  # flicker after the impact
        key_alpha(edge_m, T(18), 0.9)
        key_alpha(edge_m, T(28), 0.6)
        key_alpha(edge_m, T(35), 0.0)
        objs += [dome, fo, eo]
        # quick hexagonal flash at the moment the guard goes up
        flm = mat_fx_radial("FX_Defensa_FlashMat", "#e6f5ff", 12.0, "disc")
        hexp = [(math.cos(math.pi / 3 * i + math.pi / 6), math.sin(math.pi / 3 * i + math.pi / 6)) for i in range(6)]
        fl = fx_obj("FX_Defensa_Flash", mesh_from_polys("FX_Defensa_Flash", [hexp]), FX, root, flm)
        fl.location = (0, 0.3, 0.95)
        fl.rotation_euler = (math.radians(70), 0, 0)
        key(fl, "scale", T(9), (0.1, 0.1, 0.1))
        key(fl, "scale", T(12), (1.1, 1.1, 1.1))
        key(fl, "scale", T(17), (1.5, 1.5, 1.5))
        key_alpha(flm, T(9), 0.0)
        key_alpha(flm, T(11), 0.7)
        key_alpha(flm, T(17), 0.0)
        objs.append(fl)
    else:
        beam_m = mat_fx_radial("FX_Ventaja_BeamMat", "#ffe08a", 3.0, "vgrad")
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.36, depth=3.0, end_fill_type="NOTHING")
        beam = bpy.context.active_object
        beam.name = "FX_Ventaja_Beam"
        link(beam, FX)
        beam.data.materials.append(beam_m)
        beam.parent = root
        beam.location.z = 1.5
        key(beam, "scale", T(8), (0.1, 0.1, 0.1))
        key(beam, "scale", T(14), (1.0, 1.0, 1.0))
        key(beam, "scale", T(30), (0.6, 0.6, 1.2))
        key_alpha(beam_m, T(8), 0.0)
        key_alpha(beam_m, T(12), 0.45)
        key_alpha(beam_m, T(32), 0.0)
        objs.append(beam)
        mm = mat_fx_radial("FX_Ventaja_MoteMat", "#fff1b0", 12.0, "flat")
        for i in range(26):
            a0 = 2 * math.pi * i / 26
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=0, radius=0.035)
            mt = bpy.context.active_object
            mt.name = f"FX_Ventaja_Mote{i:02d}"
            link(mt, FX)
            mt.data.materials.append(mm)
            mt.parent = root
            r = rnd.uniform(0.45, 0.75)
            h = rnd.uniform(1.6, 2.8)
            delay = rnd.randint(0, 6)
            for k, t in enumerate((0.0, 0.35, 0.7, 1.0)):
                f = T(10 + delay + int(t * 20))
                aa = a0 + t * 2.4
                key(mt, "location", f, Vector((r * (1 - 0.4 * t) * math.cos(aa), r * (1 - 0.4 * t) * math.sin(aa), 0.1 + h * t)))
            key(mt, "scale", T(10 + delay), (0, 0, 0))
            key(mt, "scale", T(13 + delay), (1.0, 1.0, 3.2))
            key(mt, "scale", T(30 + delay), (0, 0, 0))
            objs.append(mt)
        key_alpha(mm, T(10), 1.0)
        key_alpha(mm, T(34), 0.4)

    # --- light burst ---
    ld = bpy.data.lights.new(f"FX_{K}_Light", "POINT")
    ld.color = hexc(c1)[:3]
    ld.shadow_soft_size = 0.3
    lo = bpy.data.objects.new(f"FX_{K}_Light", ld)
    FX.objects.link(lo)
    lo.parent = root
    lo.location = (0.4, -1.1, 1.4)
    for f, e in ((T(8), 0), (T(11), 500), (T(18), 180), (T(34), 0)):
        ld.energy = e
        ld.keyframe_insert("energy", frame=f)
    objs.append(lo)

    for o in objs:
        key_visibility(o, f0, f1)
        set_constant(o)
    return root


def setup_compositor(strength=0.45):
    S = bpy.context.scene
    ng = bpy.data.node_groups.get("Comp_Bloom") or bpy.data.node_groups.new("Comp_Bloom", "CompositorNodeTree")
    ng.nodes.clear()
    for it in list(ng.interface.items_tree):
        ng.interface.remove(it)
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = ng.nodes.new("CompositorNodeRLayers")
    gl = ng.nodes.new("CompositorNodeGlare")
    gl.inputs["Type"].default_value = "Bloom"
    gl.inputs["Highlights Threshold"].default_value = 3.0
    gl.inputs["Strength"].default_value = strength
    gl.inputs["Size"].default_value = 0.6
    out = ng.nodes.new("NodeGroupOutput")
    ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
    ng.links.new(gl.outputs[0], out.inputs[0])
    S.compositing_node_group = ng


def build_all_fx():
    FX = get_coll("FX")
    for o in list(FX.all_objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for m in [m for m in bpy.data.materials if m.name.startswith("FX_")]:
        bpy.data.materials.remove(m)
    roots = [build_fx(k) for k in ("ataque", "defensa", "ventaja")]
    S = bpy.context.scene
    S.frame_start, S.frame_end = 1, 116
    S.render.fps = 30
    S.timeline_markers.clear()
    for k, (a, b) in FX_RANGES.items():
        S.timeline_markers.new(f"FX {k} start", frame=a)
        S.timeline_markers.new(f"FX {k} end", frame=b)
    setup_compositor()
    return roots


def fx_camera():
    L = get_coll("Lighting")
    cd = bpy.data.cameras.get("Cam_FX") or bpy.data.cameras.new("Cam_FX")
    cd.lens = 40
    c = bpy.data.objects.get("Cam_FX") or bpy.data.objects.new("Cam_FX", cd)
    if c.name not in L.objects:
        L.objects.link(c)
    tgt = Vector((-4.9, -2.6, 0.7))
    c.location = (-3.7, -9.6, 3.9)
    c.rotation_euler = (tgt - c.location).to_track_quat("-Z", "Y").to_euler()
    cd.dof.use_dof = True
    cd.dof.focus_distance = (tgt - c.location).length
    cd.dof.aperture_fstop = 0.6  # large scene units: small f-stop gives a visible background blur
    return c
