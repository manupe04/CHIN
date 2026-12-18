"""Procedural PBR materials for the bodegon scene. Exec'd after common.py."""
import bpy


class NB:
    """Tiny node-tree builder."""

    def __init__(self, mat):
        mat.use_nodes = True
        self.nt = mat.node_tree
        self.nt.nodes.clear()
        self.out = self.n("ShaderNodeOutputMaterial")

    def n(self, kind, **inputs):
        node = self.nt.nodes.new(kind)
        for k, v in inputs.items():
            if k.startswith("_"):
                setattr(node, k[1:], v)
            else:
                self.set(node, k, v)
        return node

    def set(self, node, key, v):
        sock = node.inputs[key] if not isinstance(key, str) or key in node.inputs else None
        if sock is None:
            for s in node.inputs:
                if s.identifier == key and s.enabled:
                    sock = s
                    break
        if sock is None:
            raise KeyError(f"{node.bl_idname}.{key}")
        if isinstance(v, bpy.types.NodeSocket):
            self.nt.links.new(v, sock)
        else:
            sock.default_value = v

    def o(self, node, key=0):
        if isinstance(key, str) and key not in node.outputs:
            for s in node.outputs:
                if s.identifier == key:
                    return s
        return node.outputs[key]

    def math(self, op, a, b=0.0, clamp=False):
        m = self.n("ShaderNodeMath", _operation=op, _use_clamp=clamp)
        self.set(m, 0, a)
        self.set(m, 1, b)
        return m.outputs[0]

    def mix(self, fac, a, b, blend="MIX"):
        m = self.n("ShaderNodeMix", _data_type="RGBA", _blend_type=blend)
        self.set(m, "Factor_Float", fac)
        self.set(m, "A_Color", a)
        self.set(m, "B_Color", b)
        return self.o(m, "Result_Color")

    def ramp(self, fac, stops):
        r = self.n("ShaderNodeValToRGB")
        els = r.color_ramp.elements
        while len(els) < len(stops):
            els.new(0.5)
        for el, (pos, col) in zip(els, stops):
            el.position = pos
            el.color = col if len(col) == 4 else (*col, 1)
        self.set(r, "Fac", fac)
        return r.outputs["Color"]

    def bsdf(self, **kw):
        p = self.n("ShaderNodeBsdfPrincipled")
        for k, v in kw.items():
            self.set(p, k.replace("_", " "), v)
        self.nt.links.new(p.outputs[0], self.out.inputs["Surface"])
        return p


def new_mat(name):
    m = bpy.data.materials.get(name)
    if m:
        bpy.data.materials.remove(m)
    return bpy.data.materials.new(name)


def mat_wood(name="Wood_TableTop", dark="#140a05", light="#3e2414", scale=1.0):
    m = new_mat(name)
    b = NB(m)
    tc = b.n("ShaderNodeTexCoord")
    oi = b.n("ShaderNodeObjectInfo")
    rnd = b.math("MULTIPLY", oi.outputs["Random"], 37.0)
    mp = b.n("ShaderNodeMapping", Vector=tc.outputs["Object"], Location=(0, 0, 0), Scale=(0.07 * scale, 0.55 * scale, 0.55 * scale))
    off = b.n("ShaderNodeVectorMath", _operation="ADD")
    b.set(off, 0, mp.outputs[0])
    cmb = b.n("ShaderNodeCombineXYZ")
    b.set(cmb, "X", rnd)
    b.set(cmb, "Y", rnd)
    b.set(off, 1, cmb.outputs[0])
    vec = off.outputs[0]
    warp = b.n("ShaderNodeTexNoise", Vector=vec, Scale=1.3, Detail=3.0)
    wv = b.n("ShaderNodeVectorMath", _operation="ADD")
    b.set(wv, 0, vec)
    b.set(wv, 1, b.o(warp, "Color"))
    wave = b.n("ShaderNodeTexWave", _wave_type="RINGS", _rings_direction="Z", Vector=wv.outputs[0], Scale=3.2, Distortion=4.0, Detail=5.0, **{"Detail Scale": 1.5, "Detail Roughness": 0.6})
    nz = b.n("ShaderNodeTexNoise", Vector=vec, Scale=2.0, Detail=10.0)
    fine = b.n("ShaderNodeTexNoise", Vector=vec, Scale=90.0, Detail=4.0)
    grain = b.ramp(wave.outputs["Fac"], [(0.0, hexc(dark)), (0.5, hexc("#26150b")), (1.0, hexc(light))])
    patch = b.ramp(nz.outputs["Fac"], [(0.25, (0.45, 0.4, 0.36, 1)), (0.75, (1, 1, 1, 1))])
    col = b.mix(1.0, grain, patch, "MULTIPLY")
    col = b.mix(0.35, col, b.ramp(fine.outputs["Fac"], [(0.4, (0.6, 0.55, 0.5, 1)), (0.6, (1, 1, 1, 1))]), "MULTIPLY")
    rough = b.ramp(nz.outputs["Fac"], [(0.2, (0.38, 0.38, 0.38, 1)), (0.8, (0.72, 0.72, 0.72, 1))])
    bump = b.n("ShaderNodeBump", Strength=0.18, Distance=0.02, Height=wave.outputs["Fac"])
    b.bsdf(Base_Color=col, Roughness=b.o(b.n("ShaderNodeRGBToBW", Color=rough)), Normal=bump.outputs[0], Coat_Weight=0.25, Coat_Roughness=0.3)
    return m


def mat_felt(name="Felt_Tapete"):
    m = new_mat(name)
    b = NB(m)
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=1.2, Detail=6.0)
    fine = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=180.0, Detail=2.0)
    sep = b.n("ShaderNodeSeparateXYZ", Vector=tc.outputs["Object"])
    # wear: the centre (where cards slide) is lighter and shinier
    dx = b.math("DIVIDE", b.math("ABSOLUTE", sep.outputs[0]), 5.0)
    dy = b.math("DIVIDE", b.math("ABSOLUTE", sep.outputs[1]), 3.2)
    d = b.math("SQRT", b.math("ADD", b.math("MULTIPLY", dx, dx), b.math("MULTIPLY", dy, dy)))
    wear = b.math("SUBTRACT", 1.0, d, clamp=True)
    base = b.ramp(nz.outputs["Fac"], [(0.3, hexc("#123a2b")), (0.7, hexc("#1b4f3c"))])
    worn = b.mix(b.math("MULTIPLY", wear, 0.45), base, hexc("#2c6b50"))
    col = b.mix(0.5, worn, b.ramp(fine.outputs["Fac"], [(0.35, (0.75, 0.75, 0.75, 1)), (0.65, (1, 1, 1, 1))]), "MULTIPLY")
    bump = b.n("ShaderNodeBump", Strength=0.25, Distance=0.005, Height=fine.outputs["Fac"])
    b.bsdf(Base_Color=col, Roughness=0.95, Sheen_Weight=0.6, Sheen_Roughness=0.4, Sheen_Tint=hexc("#5fa383"), Normal=bump.outputs[0])
    return m


def mat_simple(name, color, rough=0.5, metal=0.0, coat=0.0, **extra):
    m = new_mat(name)
    b = NB(m)
    kw = dict(Base_Color=hexc(color) if isinstance(color, str) else color, Roughness=rough, Metallic=metal)
    if coat:
        kw.update(Coat_Weight=coat, Coat_Roughness=0.08)
    kw.update(extra)
    b.bsdf(**kw)
    if "Transmission_Weight" in extra:
        refractive(m)
    return m


def mat_worn_metal(name, color="#b8862e", rough=0.3, grime=0.5, scale=6.0):
    """Metal with roughness breakup and darker grime patches."""
    m = new_mat(name)
    b = NB(m)
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=scale, Detail=8.0)
    sc = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=scale * 12, Detail=3.0)
    col = b.mix(b.math("MULTIPLY", b.math("POWER", nz.outputs["Fac"], 2.0), grime), hexc(color), hexc("#2a2016"))
    rough_v = b.math("ADD", rough, b.math("MULTIPLY", sc.outputs["Fac"], 0.25))
    bump = b.n("ShaderNodeBump", Strength=0.05, Distance=0.002, Height=sc.outputs["Fac"])
    b.bsdf(Base_Color=col, Metallic=1.0, Roughness=rough_v, Normal=bump.outputs[0])
    return m


def mat_painted_tin(name, paint="#cf3a2b"):
    """Painted bottle-cap tin: glossy paint chipped at random to show the metal."""
    m = new_mat(name)
    b = NB(m)
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=14.0, Detail=12.0, Roughness=0.7)
    chip = b.math("GREATER_THAN", nz.outputs["Fac"], 0.66)
    paint_col = b.mix(b.math("MULTIPLY", nz.outputs["Fac"], 0.25), hexc(paint), hexc("#4a1410"))
    col = b.mix(chip, paint_col, hexc("#b9b4aa"))
    metal = chip
    rough = b.mix(chip, (0.22, 0.22, 0.22, 1), (0.35, 0.35, 0.35, 1))
    bump = b.n("ShaderNodeBump", Strength=0.3, Distance=0.002, Height=chip)
    b.bsdf(Base_Color=col, Metallic=metal, Roughness=b.o(b.n("ShaderNodeRGBToBW", Color=rough)), Normal=bump.outputs[0], Coat_Weight=0.4, Coat_Roughness=0.1)
    return m


def mat_enamel(name, color, crackle=True):
    m = new_mat(name)
    b = NB(m)
    tc = b.n("ShaderNodeTexCoord")
    nz = b.n("ShaderNodeTexNoise", Vector=tc.outputs["Object"], Scale=20.0, Detail=6.0)
    col = b.mix(b.math("MULTIPLY", nz.outputs["Fac"], 0.18), hexc(color), hexc("#000000"))
    kw = dict(Base_Color=col, Roughness=0.22, Coat_Weight=1.0, Coat_Roughness=0.1)
    if crackle:
        vor = b.n("ShaderNodeTexVoronoi", _feature="DISTANCE_TO_EDGE", Vector=tc.outputs["Object"], Scale=40.0)
        cr = b.math("LESS_THAN", vor.outputs["Distance"], 0.02)
        kw["Normal"] = b.n("ShaderNodeBump", Strength=0.08, Distance=0.001, Height=cr).outputs[0]
    b.bsdf(**kw)
    return m


def mat_glass(name, tint="#cfe3dc", rough=0.03):
    m = new_mat(name)
    b = NB(m)
    b.bsdf(Base_Color=hexc(tint), Roughness=rough, Transmission_Weight=1.0, IOR=1.48)
    refractive(m)
    return m


def refractive(m, thickness=0.0):
    m.use_raytrace_refraction = True
    m.surface_render_method = "DITHERED"
    return m


def mat_fx(name, color, strength=8.0):
    """Unlit additive-looking FX: emission mixed with transparency through a keyable 'Alpha' value node."""
    m = new_mat(name)
    b = NB(m)
    val = b.n("ShaderNodeValue")
    val.name = "FXAlpha"
    val.label = "FXAlpha"
    val.outputs[0].default_value = 1.0
    em = b.n("ShaderNodeEmission", Color=hexc(color), Strength=strength)
    tr = b.n("ShaderNodeBsdfTransparent")
    mx = b.n("ShaderNodeMixShader")
    b.set(mx, 0, val.outputs[0])
    b.nt.links.new(tr.outputs[0], mx.inputs[1])
    b.nt.links.new(em.outputs[0], mx.inputs[2])
    b.nt.links.new(mx.outputs[0], b.out.inputs["Surface"])
    try:
        m.surface_render_method = "BLENDED"
    except Exception:
        pass
    m.use_backface_culling = False
    return m


def mat_alpha_glass(name, color="#f4f4f0", alpha=0.12, rough=0.04, emission=None, strength=0.0):
    """Real-time friendly glass: alpha-blended Principled (maps to glTF alphaMode BLEND), keeps contents visible."""
    m = new_mat(name)
    b = NB(m)
    kw = dict(Base_Color=hexc(color), Roughness=rough, Alpha=alpha, Specular_IOR_Level=0.8, Coat_Weight=0.3, Coat_Roughness=0.03)
    if emission:
        kw.update(Emission_Color=hexc(emission), Emission_Strength=strength)
    b.bsdf(**kw)
    m.surface_render_method = "BLENDED"
    m.use_backface_culling = False
    try:
        m.use_transparency_overlap = True
    except Exception:
        pass
    return m
