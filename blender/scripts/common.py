"""Shared helpers for the CHIN bodegon Blender scene. Exec'd inside Blender."""
import bpy, bmesh, math, os
from mathutils import Vector

ROOT = r"C:\workspace\projects\CHIN\blender"
TEX = os.path.join(ROOT, "textures")
ICONS = os.path.join(TEX, "icons")
FONT_BOLD = r"C:\Windows\Fonts\BOOKOSB.TTF"
FONT_REG = r"C:\Windows\Fonts\BOOKOS.TTF"

INK = "#1c1a17"
PAPER = "#fbf5e6"
SUIT_COLOR = {"oro": "#c98a00", "copa": "#cf3a2b", "espada": "#2e7fa8", "basto": "#1f5a44"}
PINTAS = {"oro": 0, "copa": 1, "espada": 2, "basto": 3}


def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hexc(h, a=1.0):
    h = h.lstrip("#")
    return (*[srgb_to_lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)], a)


def get_coll(name, parent=None, scene=None):
    scene = scene or bpy.context.scene
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
    parent = parent or scene.collection
    if c.name not in [x.name for x in parent.children]:
        parent.children.link(c)
    return c


def link(obj, coll):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    coll.objects.link(obj)
    return obj


def rrect_pts(w, h, r, seg=8):
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for cx, cy, a0 in corners:
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def mesh_from_polys(name, polys, z=0.0):
    """polys: list of point lists (each one ngon)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    for pts in polys:
        vs = [bm.verts.new((x, y, z)) for x, y in pts]
        bm.faces.new(vs)
    bm.to_mesh(me)
    bm.free()
    return me


def ring_mesh(name, outer, inner, z=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vo = [bm.verts.new((x, y, z)) for x, y in outer]
    vi = [bm.verts.new((x, y, z)) for x, y in inner]
    n = len(vo)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((vo[i], vo[j], vi[j], vi[i]))
    bm.to_mesh(me)
    bm.free()
    return me


def obj_from_mesh(name, me, coll):
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    return o


def emit_mat(name, color_hex, strength=1.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hexc(color_hex)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m


def set_mat(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)


def import_icon(key, coll, size, x, y, z, mat, name=None, rot=0.0):
    """Imports an SVG icon as a filled 2D curve, fitted (max dimension = size) and centred at x, y."""
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(ICONS, key + ".svg"))
    new = [o for o in bpy.data.objects if o not in before]
    o = new[0]
    tmpcoll = o.users_collection[0]
    if len(new) > 1:
        for extra in new[1:]:
            for s in extra.data.splines:
                pass
    link(o, coll)
    if tmpcoll.name.endswith(".svg") and not tmpcoll.objects:
        bpy.data.collections.remove(tmpcoll)
    o.name = name or ("icon_" + key)
    bb = [Vector(c) for c in o.bound_box]
    mn = Vector((min(v.x for v in bb), min(v.y for v in bb), 0))
    mx = Vector((max(v.x for v in bb), max(v.y for v in bb), 0))
    dim = max(mx.x - mn.x, mx.y - mn.y)
    s = size / dim
    ctr = (mn + mx) / 2
    o.scale = (s, s, s)
    c, sn = math.cos(rot), math.sin(rot)
    ox, oy = ctr.x * s, ctr.y * s
    o.location = (x - (c * ox - sn * oy), y - (sn * ox + c * oy), z)
    o.rotation_euler = (0, 0, rot)
    o.data.materials.clear()
    o.data.materials.append(mat)
    return o


def text_obj(name, body, coll, size, x, y, z, mat, font=FONT_BOLD, align="CENTER", rot=0.0, spacing=1.0):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.size = size
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.space_character = spacing
    o = bpy.data.objects.new(name, cu)
    coll.objects.link(o)
    o.location = (x, y, z)
    o.rotation_euler = (0, 0, rot)
    cu.materials.append(mat)
    return o
