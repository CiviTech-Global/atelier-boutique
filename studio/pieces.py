"""MAISON ROUGE studio, part 1: geometry and materials of the pieces we draw ourselves.

One Blender unit is one centimetre. Everything faces -Y. The designs share one motif, the needle
and thread: the bag closes with a brass needle, and the jewellery is thread, twisted, in metal.
"""
import bpy, math, os, random
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = False            # True while exporting models for the site: procedural detail is left out there

BAG = {"grenat": ("#4a0526", "#7d1532"), "espresso": ("#2b1710", "#5a3a28"), "ivoire": ("#cdbda2", "#e9dfcb"), "noir": ("#0d0b0b", "#2c2826")}
METAL = {"gold": "#d9a75c", "silver": "#cfcfcd"}
SCENT = {"rouge": ("#5b0c1c", "#c4506a", "Rouge"), "ivoire": ("#e2d8c5", "#efd9a6", "Ivoire"), "nuit": ("#1a1210", "#b9743a", "Nuit")}


# ------------------------------------------------------------------ materials
def lin(h):
    v = [int(h.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)


def mat(name, color, metal=0., rough=.4, coat=0., glass=0., ior=1.5, sheen=0., spec=.5, sss=0.):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    for k, v in {"Base Color": (*lin(color), 1), "Metallic": metal, "Roughness": rough, "Coat Weight": coat, "Coat Roughness": .08, "Transmission Weight": glass, "IOR": ior, "Sheen Weight": sheen, "Specular IOR Level": spec, "Subsurface Weight": sss}.items():
        b.inputs[k].default_value = v
    if sss: b.inputs["Subsurface Radius"].default_value = (1, .8, .6); b.inputs["Subsurface Scale"].default_value = .15
    return m


def nodes(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]


def leather(name, color, rough=.4):
    """Pebbled calf: two sizes of cell for the grain, a slow drift in polish, and pores."""
    m = mat(name, color, 0, rough, coat=.12, spec=.45)
    if WEB or m.get("done"): return m
    m["done"] = True; n, l, b = nodes(m)
    co = n.new("ShaderNodeTexCoord")
    wob = n.new("ShaderNodeTexNoise"); wob.inputs["Scale"].default_value = 3; l.new(co.outputs["Object"], wob.inputs["Vector"])
    add = n.new("ShaderNodeVectorMath"); add.operation = "MULTIPLY_ADD"; add.inputs[1].default_value = (.12,) * 3
    l.new(wob.outputs["Color"], add.inputs[0]); l.new(co.outputs["Object"], add.inputs[2])
    v = n.new("ShaderNodeTexVoronoi"); v.feature = "DISTANCE_TO_EDGE"; v.inputs["Scale"].default_value = 7.5; l.new(add.outputs[0], v.inputs["Vector"])
    r = n.new("ShaderNodeMapRange"); r.inputs["From Max"].default_value = .16; r.interpolation_type = "SMOOTHSTEP"; l.new(v.outputs[0], r.inputs["Value"])
    f = n.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 42; f.inputs["Detail"].default_value = 4; l.new(co.outputs["Object"], f.inputs["Vector"])
    mx = n.new("ShaderNodeMath"); mx.operation = "MULTIPLY_ADD"; mx.inputs[1].default_value = .25; l.new(f.outputs[0], mx.inputs[0]); l.new(r.outputs[0], mx.inputs[2])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .32; bp.inputs["Distance"].default_value = .018; l.new(mx.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    s = n.new("ShaderNodeTexNoise"); s.inputs["Scale"].default_value = .35; s.inputs["Detail"].default_value = 5; l.new(co.outputs["Object"], s.inputs["Vector"])
    q = n.new("ShaderNodeMapRange"); q.inputs["To Min"].default_value = rough - .1; q.inputs["To Max"].default_value = rough + .14; l.new(s.outputs[0], q.inputs["Value"]); l.new(q.outputs[0], b.inputs["Roughness"])
    # The dye sits a little deeper in the creases.
    c = n.new("ShaderNodeMix"); c.data_type = "RGBA"; dark = tuple(x * .55 for x in lin(color)); c.inputs[6].default_value = (*dark, 1); c.inputs[7].default_value = (*lin(color), 1); l.new(r.outputs[0], c.inputs[0]); l.new(c.outputs[2], b.inputs["Base Color"])
    return m


def polished(name, color, rough=.13):
    m = mat(name, color, 1, rough)
    if WEB or m.get("done"): return m
    m["done"] = True; n, l, b = nodes(m); co = n.new("ShaderNodeTexCoord")
    s = n.new("ShaderNodeTexNoise"); s.inputs["Scale"].default_value = 1.4; s.inputs["Detail"].default_value = 8; l.new(co.outputs["Object"], s.inputs["Vector"])
    q = n.new("ShaderNodeMapRange"); q.inputs["To Min"].default_value = max(.03, rough - .07); q.inputs["To Max"].default_value = rough + .09; l.new(s.outputs[0], q.inputs["Value"]); l.new(q.outputs[0], b.inputs["Roughness"])
    return m


def clear(m, dye=None):
    """Glass that lets light through to what stands behind it (caustics are off)."""
    if WEB: return m
    n, l, b = nodes(m); out = n["Material Output"]
    lp = n.new("ShaderNodeLightPath"); tr = n.new("ShaderNodeBsdfTransparent"); mx = n.new("ShaderNodeMixShader")
    tr.inputs[0].default_value = b.inputs["Base Color"].default_value
    if dye:      # colour comes from depth of liquid, not from its surface, so long light paths stay red instead of going black
        b.inputs["Base Color"].default_value = (1, 1, 1, 1); a = n.new("ShaderNodeVolumeAbsorption"); a.inputs[0].default_value = (*lin(dye), 1); a.inputs[1].default_value = .95; l.new(a.outputs[0], out.inputs[1])
    l.new(lp.outputs["Is Shadow Ray"], mx.inputs[0]); l.new(b.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    return m


# ------------------------------------------------------------------ mesh helpers
def obj(name, vs, fs, m, uv=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.validate(); me.update()
    for p in me.polygons: p.use_smooth = smooth
    if uv:
        lay = me.uv_layers.new(name="UV")
        for lp in me.loops: lay.data[lp.index].uv = uv[lp.vertex_index]
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o


def fix_normals(o):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o


def rounded(pts, r, n=8):
    """A closed outline with its corners rounded. `r` may be one radius or one per corner."""
    out = []; k = len(pts); rs = r if isinstance(r, (list, tuple)) else [r] * k
    for i, p in enumerate(pts):
        p = Vector(p); a = (Vector(pts[i - 1]) - p).normalized(); b = (Vector(pts[(i + 1) % k]) - p).normalized()
        half = a.angle(b) / 2; d = rs[i] / math.tan(half); c = p + (a + b).normalized() * (rs[i] / math.sin(half))
        s, e = p + a * d - c, p + b * d - c; sweep = s.angle(e)
        sign = 1 if s.x * e.y - s.y * e.x > 0 else -1
        for j in range(n + 1):
            t = sign * sweep * j / n; out.append(c + Vector((s.x * math.cos(t) - s.y * math.sin(t), s.x * math.sin(t) + s.y * math.cos(t))))
    return out


def dense(loop, step=.45):
    out = []
    for i, p in enumerate(loop):
        q = loop[(i + 1) % len(loop)]; k = max(1, int((q - p).length / step)); out += [p.lerp(q, j / k) for j in range(k)]
    return out


def sheet(name, outline, surf, t, m, roll=.12, off=0.):
    """A piece of leather: a flat outline laid on a surface, given thickness and a turned edge.
    `surf(u, v)` returns a point and the outward normal there."""
    ol = dense(outline); n = len(ol); c = sum(ol, Vector((0, 0))) / n
    nor = []
    for i in range(n):
        d = (ol[(i + 1) % n] - ol[i - 1]).normalized(); v = Vector((d.y, -d.x)); nor.append(v if v.dot(ol[i] - c) > 0 else -v)
    rows = [([ol[i] - nor[i] * (roll * (1 - math.sin(a))) for i in range(n)], t - roll * (1 - math.cos(a))) for a in [math.pi / 2 * k / 5 for k in range(6)]] + [(ol, 0.)]
    inner = rows[0][0]; vs, fs, uv = [], [], []
    def put(q, h):
        p, nn = surf(q.x, q.y); vs.append(p + nn * (h + off)); uv.append((q.x / 6, q.y / 6))
    ks = [k / 44 for k in range(44)] + [.99]        # close rings, so a sheet can follow a tight fold
    put(c, t)
    for k in ks[1:]:
        for q in inner: put(c.lerp(q, k), t)
    for ring, h in rows:
        for q in ring: put(q, h)
    for i in range(n): fs.append((0, 1 + i, 1 + (i + 1) % n))
    for r in range(len(ks) - 1 + len(rows) - 1):
        a, b = 1 + r * n, 1 + (r + 1) * n
        for i in range(n): j = (i + 1) % n; fs.append((a + i, b + i, b + j, a + j))
    return fix_normals(obj(name, vs, fs, m, uv))


def loft(name, rings, m, cap=True):
    n = len(rings[0]); vs = [v for r in rings for v in r]; fs = []
    for r in range(len(rings) - 1):
        for i in range(n): j = (i + 1) % n; fs.append((r * n + i, r * n + j, (r + 1) * n + j, (r + 1) * n + i))
    if cap: fs += [tuple(range(n)), tuple((len(rings) - 1) * n + i for i in range(n))]
    return fix_normals(obj(name, vs, fs, m, [(v[0] / 6 + v[1] / 6, v[2] / 6) for v in vs]))


def tube(name, path, radius, m, sides=20, closed=False):
    """A round bar along a path. `radius` is a number or a function of 0..1."""
    n = len(path); f = radius if callable(radius) else (lambda t: radius); rings = []
    tan = [((path[(i + 1) % n] if closed or i < n - 1 else path[i]) - (path[i - 1] if closed or i else path[i])).normalized() for i in range(n)]
    up = tan[0].orthogonal().normalized()
    for i in range(n):
        up = (up - tan[i] * up.dot(tan[i])).normalized(); side = tan[i].cross(up); r = f(i / (n - 1))
        rings.append([path[i] + (up * math.cos(a) + side * math.sin(a)) * r for a in [2 * math.pi * k / sides for k in range(sides)]])
    if closed: rings.append(rings[0]) if False else None
    vs = [v for r in rings for v in r]; fs = []; rows = n if closed else n - 1
    for r in range(rows):
        a, b = r * sides, ((r + 1) % n) * sides
        for i in range(sides): j = (i + 1) % sides; fs.append((a + i, a + j, b + j, b + i))
    if not closed: fs += [tuple(range(sides)), tuple((n - 1) * sides + i for i in range(sides))]
    return fix_normals(obj(name, vs, fs, m, [(k % sides / sides, k // sides * .08) for k in range(len(vs))]))


def turned(name, profile, m, seg=96, cap=True):
    """Turned on a lathe: (radius, z) pairs around the Z axis."""
    return fix_normals(loft(name, [[Vector((r * math.cos(a), r * math.sin(a), z)) for a in [2 * math.pi * k / seg for k in range(seg)]] for r, z in profile], m, cap))


def bevel_profile(r, z0, z1, e, n=6):
    q = [math.pi / 2 * k / n for k in range(n + 1)]
    return [(r - e + e * math.sin(a), z0 + e - e * math.cos(a)) for a in q] + [(r - e + e * math.cos(a), z1 - e + e * math.sin(a)) for a in q]


def ball(name, r, at, m, squash=1.):
    n = 14; return_ = turned(name, [(max(1e-4, r * math.sin(math.pi * k / n)), -r * squash * math.cos(math.pi * k / n)) for k in range(n + 1)], m, 32); return_.location = at; return return_


def stitches(name, pts, nors, m, special=None, length=.34, gap=.14, r=.042):
    """Saddle stitches along a line of points. `special` = (index, material) marks the red one."""
    d = [0.]
    for a, b in zip(pts, pts[1:]): d.append(d[-1] + (b - a).length)
    count = int(d[-1] / (length + gap)); pitch = d[-1] / count; made = []; i = 0
    def at(s):
        nonlocal i
        while i < len(d) - 2 and d[i + 1] < s: i += 1
        while i > 0 and d[i] > s: i -= 1
        t = (s - d[i]) / max(1e-6, d[i + 1] - d[i]); return pts[i].lerp(pts[i + 1], t), nors[i].lerp(nors[i + 1], t).normalized()
    groups = {}
    for k in range(count):
        a, na = at(k * pitch + gap / 2); b, _ = at((k + 1) * pitch - gap / 2); mid = (a + b) / 2 + na * .02
        path = [a.lerp(b, t) + na * (.05 * math.sin(math.pi * t) - .02) for t in [j / 6 for j in range(7)]]
        groups.setdefault("red" if special and k == special[0] else "main", []).append(path)
    for g, paths in groups.items():
        vs, fs = [], []; sides = 8
        for path in paths:
            base = len(vs); ax = (path[-1] - path[0]).normalized(); up = ax.orthogonal().normalized(); sd = ax.cross(up)
            for j, p in enumerate(path):
                rr = r * (1.35 if g == "red" else 1) * (.35 + .65 * math.sin(math.pi * (j + .6) / 7.2)); vs += [p + (up * math.cos(a) + sd * math.sin(a)) * rr for a in [2 * math.pi * q / sides for q in range(sides)]]
            for j in range(6):
                for q in range(sides): w = (q + 1) % sides; fs.append((base + j * sides + q, base + j * sides + w, base + (j + 1) * sides + w, base + (j + 1) * sides + q))
            fs += [tuple(base + q for q in range(sides)), tuple(base + 6 * sides + q for q in range(sides))]
        made.append(fix_normals(obj(name + g, vs, fs, special[1] if g == "red" else m)))
    return made


# ------------------------------------------------------------------ the bag
def bag(colour="grenat"):
    dye, thread = BAG[colour]
    L = leather("Leather", dye); inner = leather("Gusset", dye, .5); E = mat("Edge", dye, 0, .32, coat=.3); T = mat("Thread", thread, 0, .7, sheen=.3); R = mat("RedThread", "#c1122f", 0, .55, sheen=.3); B = polished("Brass", "#c99a55", .16)
    H, W0, W1, D0, D1 = 19., 14., 11.2, 5.6, 3.1                # height; half widths and half depths, bottom and top
    hw = lambda z: W0 + (W1 - W0) * z / H; hd = lambda z: D0 + (D1 - D0) * z / H
    slope = Vector((0, -H, 0)).normalized(); front_n = Vector((0, -H, (D0 - D1))).normalized()
    belly = lambda x, z: .55 * max(0, 1 - (x / hw(z)) ** 2) * math.sin(math.pi * min(1, max(0, z / H))) ** .8

    def face(side):
        n = Vector((0, front_n.y * side, front_n.z))
        return lambda x, z: (Vector((x, -side * hd(z), z)) + n * belly(x, z), n)
    # Gusset: the soft box between the two faces, folding inwards at the sides.
    rings = []
    for k in range(25):
        z = .25 + (H - .5) * k / 24; a, b = hw(z) - .45, hd(z) - .05; fold = 1.5 * (z / H) ** 1.3; ring = []
        for x, y in dense(rounded([(-a, -b), (a, -b), (a, b), (-a, b)], .9, 6), .5):
            s = max(0, 1 - abs(y) / b) ** 1.2; ring.append(Vector((x - math.copysign(fold * s, x) if abs(x) > a - 1.6 else x, y, z)))
        rings.append(ring)
    n0 = min(len(r) for r in rings); rings = [[r[int(i * len(r) / n0)] for i in range(n0)] for r in rings]
    loft("Gusset", rings, inner)
    ol = rounded([(-hw(0), 0), (hw(0), 0), (hw(H), H), (-hw(H), H)], [1.5, 1.5, .8, .8], 10)
    for s, nm in ((1, "Front"), (-1, "Back")):
        sheet(nm, ol, face(s), .34, L, .16)
        ins = dense(rounded([(-hw(0) + .62, .62), (hw(0) - .62, .62), (hw(H) - .6, H - .3), (-hw(H) + .6, H - .3)], [1.1, 1.1, .5, .5], 10), .2)
        P = [face(s)(p.x, p.y) for p in ins]; pts = [p + n * .34 for p, n in P]; stitches("Stitch" + nm, pts + pts[:1], [n for _, n in P] + [P[0][1]], T)

    # Flap: one piece from the back, over the top, down the front. Its length runs along a rounded profile.
    top = H + .28; r = 1.0; yb, yf = hd(H) + .42, -hd(H) - .42; prof = [(Vector((0, yb + .16, top - 5.2)), Vector((0, 1, .1)).normalized())]
    for k in range(9): a = math.pi / 2 * k / 8; prof.append((Vector((0, yb - r + r * math.cos(a), top - r + r * math.sin(a))), Vector((0, math.cos(a), math.sin(a)))))
    for k in range(9): a = math.pi / 2 * k / 8; prof.append((Vector((0, yf + r - r * math.sin(a), top - r + r * math.cos(a))), Vector((0, -math.sin(a), math.cos(a)))))
    for k in range(1, 13):
        z = top - r - 8.6 * k / 12; ease = min(1, k / 4); y = -hd(z) - .42 - .50 * ease * math.sin(math.pi * z / H) ** .8
        prof.append((Vector((0, min(y, yf), z)), front_n))
    s = [0.]
    for (a, _), (b, _) in zip(prof, prof[1:]): s.append(s[-1] + (b - a).length)
    S1 = s[-1]
    def along(v):
        v = min(max(v, 0), S1); i = max(j for j in range(len(s) - 1) if s[j] <= v + 1e-9); t = (v - s[i]) / (s[i + 1] - s[i]); return prof[i][0].lerp(prof[i + 1][0], t), prof[i][1].lerp(prof[i + 1][1], t).normalized()
    def flap(x, v):
        p, n = along(v); near = max(0, (v - 9) / (S1 - 9)); sag = -.32 * (abs(x) / 11.4) ** 2.5 * near
        return Vector((x, p.y, p.z)) + n * sag, n
    fw = lambda v: hw(max(0, min(H, along(v)[0].z))) + .04
    fo = [Vector((-fw(0) + .2, 0)), Vector((fw(0) - .2, 0)), Vector((fw(5), 5.2)), Vector((fw(9), 9.6)), Vector((fw(S1) - .1, S1 - 1.4)), Vector((0, S1)), Vector((-fw(S1) + .1, S1 - 1.4)), Vector((-fw(9), 9.6)), Vector((-fw(5), 5.2))]
    sheet("Flap", rounded(fo, [.6, .6, 1, 2, 2.2, 9, 2.2, 2, 1], 12), flap, .3, L, .14, .03)
    fi = [Vector((p.x * .955, .5 + p.y * (S1 - 1.05) / S1)) for p in fo]; line = dense(rounded(fi, [.4, .4, 1, 2, 1.9, 9, 1.9, 2, 1], 12), .2)
    pts = [flap(p.x, p.y) for p in line]; low = min(range(len(line)), key=lambda i: (line[i] - Vector((4.6, S1 - 1.0))).length)
    run = [p + n * .33 for p, n in pts]; dist = sum((b - a).length for a, b in zip(run[:low], run[1:low + 1]))
    stitches("StitchFlap", run + run[:1], [n for _, n in pts] + [pts[0][1]], T, (int(dist / .48), R))

    # The needle clasp: a brass needle through two staples, its eye holding the red thread.
    p, n = flap(0, S1 - 2.3); q = p + n * .62; ry = q.y; rz = q.z
    tube("Needle", [Vector((x, ry - .16, rz)) for x in [-4.4 + 8.8 * k / 60 for k in range(61)]], lambda t: .19 * min(1, (1 - t) * 6 + .06) * (1 if t > .06 else .55 + t * 7.5), B, 24)
    eye = [Vector((-4.9 + .62 * math.cos(a), ry - .16, rz + .25 * math.sin(a))) for a in [2 * math.pi * k / 40 for k in range(40)]]; tube("Eye", eye, .085, B, 14, True)
    for x in (-1.5, 1.5):
        arc = [Vector((x, ry + .46 - .98 * math.sin(a), rz + .50 * math.cos(a))) for a in [math.pi * k / 24 for k in range(25)]]; tube("Staple", arc, .15, B, 18)
        for dz in (-.5, .5): ball("Boss", .27, (x, ry + .36, rz + dz), B, .55)
    th = [Vector((-4.95 - .05 * math.sin(t * 5), ry - .16 - .28 * math.sin(math.pi * min(1, t * 3)), rz - .1 - 3.4 * t)) for t in [k / 40 for k in range(41)]]; tube("Tail", th, .055, R, 10)
    tube("Knot", [Vector((-4.92 + .14 * math.cos(a), ry - .2 + .12 * math.sin(a), rz - .2 - .012 * k)) for k, a in enumerate([2 * math.pi * j / 12 for j in range(37)])], .06, R, 10)

    # Handle: a rolled arch held by brass rings on leather tabs.
    arch = []
    for k in range(65):
        a = math.pi * k / 64; arch.append(Vector((-6.1 * math.cos(a) * (1 - .06 * math.sin(a)), 0, top + 1.75 + 8.1 * math.sin(a) ** .82)))
    tube("Handle", arch, lambda t: .52 + .16 * math.sin(math.pi * t), L, 28)
    seam = [(p + (p - Vector((0, 0, top + 2))).normalized() * -.0 + Vector((0, -.66, 0)) * (.52 + .16 * math.sin(math.pi * k / 64)) / .66) for k, p in enumerate(arch)]; stitches("StitchHandle", seam[3:-3], [Vector((0, -1, 0))] * 59, T, None, .28, .13, .034)
    for sx in (-1, 1):
        x = sx * 6.1; tube("Collar", [Vector((x, 0, top + 1.25 + .9 * k / 6)) for k in range(7)], .64, B, 32)
        ring = [Vector((x, .95 * math.cos(a), top + .72 + .62 * math.sin(a))) for a in [2 * math.pi * k / 48 for k in range(48)]]; tube("Ring", ring, .14, B, 16, True)
        def tab(u, v, x=x): return Vector((x + u, v, top + .30 + .16 * math.exp(-(v * 2.4) ** 2))), Vector((0, 0, 1))
        sheet("Tab", rounded([(-.85, -2.1), (.85, -2.1), (.85, 2.1), (-.85, 2.1)], .8, 10), tab, .2, L, .09)
        for y in (-1.45, 1.45): ball("Stud", .2, (x, y, top + .52), B, .6)
    for x in (-10.4, 10.4):
        for y in (-3.6, 3.6): ball("Foot", .55, (x, y, .02), B, .8)
    return {"size": (28, 11.5, 30), "lift": .42}


# ------------------------------------------------------------------ fragrance
def box_rings(w, d, h, r, e, z0=0., n=8):
    """A block with rounded upright edges (r) and softened top and bottom (e), as loft rings."""
    out = []
    for k in range(n + 1): a = math.pi / 2 * k / n; out.append((e * (1 - math.sin(a)), z0 + e * (1 - math.cos(a))))
    for k in range(n + 1): a = math.pi / 2 * k / n; out.append((e * (1 - math.cos(a)), z0 + h - e * (1 - math.sin(a))))
    ring = lambda i, z: [Vector((p.x, p.y, z)) for p in rounded([(-w + i, -d + i), (w - i, -d + i), (w - i, d - i), (-w + i, d - i)], max(.05, r - i), 10)]
    return [ring(i, z) for i, z in out]


def font():
    p = os.path.join(HERE, ".cache", "imbue.ttf"); return bpy.data.fonts.load(p, check_existing=True) if os.path.exists(p) else None


def words(text, size, at, m, track=1.0, depth=.004):
    c = bpy.data.curves.new("Words", "FONT"); c.body = text; c.size = size; c.align_x = "CENTER"; c.align_y = "CENTER"; c.space_character = track; c.extrude = depth; c.offset = size * .006
    f = font()
    if f: c.font = f
    o = bpy.data.objects.new("Words", c); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (math.pi / 2, 0, 0); c.materials.append(m); return o


def scent(kind="rouge"):
    cap, juice, name = SCENT[kind]
    G = clear(mat("Glass", "#fbfaf7", 0, .0, glass=1, ior=1.5)); J = clear(mat("Juice", juice, 0, 0, glass=1, ior=1.36), juice); B = polished("Brass", "#c99a55", .18)
    if kind == "ivoire":
        C = mat("Cap", cap, 0, .34, coat=.1, sss=.15)
        if not WEB and not C.get("done"):
            C["done"] = True; n, l, b = nodes(C); co = n.new("ShaderNodeTexCoord"); w = n.new("ShaderNodeTexNoise"); w.inputs["Scale"].default_value = .7; w.inputs["Detail"].default_value = 9; w.inputs["Distortion"].default_value = 2.2
            r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .47; r.color_ramp.elements[0].color = (*lin(cap), 1); r.color_ramp.elements[1].position = .5; r.color_ramp.elements[1].color = (*lin("#b9a78c"), 1); e = r.color_ramp.elements.new(.535); e.color = (*lin(cap), 1)
            l.new(co.outputs["Object"], w.inputs["Vector"]); l.new(w.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs["Base Color"])
    else: C = mat("Cap", cap, 0, .16 if kind == "rouge" else .42, coat=1 if kind == "rouge" else .15)
    outer = box_rings(3.3, 1.9, 8.6, .55, .22); o = loft("Glass", outer, G)
    cav = [[Vector((v.x, v.y, v.z)) for v in r] for r in box_rings(2.75, 1.32, 6.7, .4, .3, 1.25)]; c = loft("Cavity", cav, G); c.data.flip_normals()
    base = box_rings(2.75, 1.32, 5.5, .4, .3, 1.245); wall = lambda z, i: [Vector((p.x, p.y, z)) for p in rounded([(-2.761 + i, -1.331 + i), (2.761 - i, -1.331 + i), (2.761 - i, 1.331 - i), (-2.761 + i, 1.331 - i)], .4, 10)]
    fill = [[Vector((v.x * 1.004, v.y * 1.008, v.z)) for v in r] for r in base[:9]] + [wall(1.6, 0), wall(6.84, 0), wall(6.86, .02), wall(6.87, .06), wall(6.87, .2)]   # rings by the edge keep the sides flat
    loft("Juice", fill, J)
    turned("Dip", [(.11, 1.5), (.11, 8.2)], G, 20)
    turned("Collar", bevel_profile(1.28, 8.58, 9.0, .06), B); turned("Cap", bevel_profile(1.62, 9.02, 12.7, .13, 8), C)
    # The red thread, wound three times round the neck.
    R = mat("RedThread", "#b0122c", 0, .6, sheen=.4)
    tube("Wound", [Vector((1.33 * math.cos(a), 1.33 * math.sin(a), 8.66 + .11 * a / (2 * math.pi))) for a in [2 * math.pi * k / 48 for k in range(48 * 3)]], .055, R, 10)
    P = mat("Paper", "#f4ecdd", 0, .85, sheen=.2); ink = mat("Ink", "#4a0a18", 0, .5)
    lab = lambda u, v: (Vector((u, -1.9, v)), Vector((0, -1, 0))); sheet("Label", rounded([(-1.75, 2.5), (1.75, 2.5), (1.75, 5.7), (-1.75, 5.7)], .06, 4), lab, .028, P, .012, .002)
    words(name, 1.42, (0, -1.932, 4.42), ink, .96); words("MAISON ROUGE", .4, (0, -1.932, 3.38), ink, 1.18); words("EAU DE PARFUM   100 ML", .235, (0, -1.932, 2.94), ink, 1.2)
    return {"size": (6.6, 3.8, 12.7), "lift": 0}


# ------------------------------------------------------------------ jewellery: thread, in metal
def twist(center, radius, strands, turns, thick, m, steps=900, plane="xz", taper=None, arc=(0, 2 * math.pi)):
    """Strands wound round each other along an arc."""
    closed = arc[1] - arc[0] > 6.28; made = []
    for s in range(strands):
        path = []
        for k in range(steps):
            t = k / (steps if closed else steps - 1); a = arc[0] + (arc[1] - arc[0]) * t; b = 2 * math.pi * (turns * t + s / strands); w = taper(t) if taper else 1
            rad = radius + thick * 1.02 * w * math.cos(b); off = thick * 1.02 * w * math.sin(b)
            path.append(Vector(center) + (Vector((rad * math.cos(a), off, rad * math.sin(a))) if plane == "xz" else Vector((rad * math.cos(a), rad * math.sin(a), off))))
        made.append(tube("Strand%d" % s, path, (lambda t: thick * taper(t)) if taper else thick, m, 16, closed))
    return made


def hoops(metal="gold"):
    M = polished("Metal", METAL[metal], .11); all_ = []
    gap = .32
    for i in (0, 1):
        ob = twist((0, 0, 0), 1.55, 3, 11, .165, M, 1000, taper=lambda t: .45 + .55 * math.sin(math.pi * t) ** .55, arc=(math.pi / 2 + gap, math.pi / 2 + 2 * math.pi - gap))
        post = [Vector((1.55 * math.cos(a), 0, 1.55 * math.sin(a))) for a in [math.pi / 2 - gap - .02 + (2 * gap + .04) * k / 24 for k in range(25)]]; ob.append(tube("Post", post, .055, M, 14))
        for e in (-1, 1): a = math.pi / 2 + e * gap; ob.append(ball("Bead", .15, (1.55 * math.cos(a), 0, 1.55 * math.sin(a)), M))
        em = bpy.data.objects.new("Hoop%d" % i, None); bpy.context.collection.objects.link(em)
        for o in ob: o.parent = em
        all_.append(em)
    return {"size": (3.5, 1, 3.5), "parts": all_, "lift": 0}


def ring(metal="gold"):
    M = polished("Metal", METAL[metal], .10); em = bpy.data.objects.new("Ring", None); bpy.context.collection.objects.link(em)
    for z in (-.21, .21):
        for o in twist((0, 0, z), .97, 3, 16, .085, M, 1200, "xy"): o.parent = em
    band = turned("Band", [(1.0, -.2), (1.06, -.16), (1.08, 0), (1.06, .16), (1.0, .2), (.9, .2), (.89, 0), (.9, -.2), (1.0, -.2)], M, 128, False); band.parent = em
    return {"size": (2.2, 2.2, .8), "parts": [em], "lift": 0}


def cuff(metal="gold"):
    """An open bracelet: a twisted cord that ends in a needle's point and a needle's eye."""
    M = polished("Metal", METAL[metal], .11); R = 2.95; em = bpy.data.objects.new("Cuff", None); bpy.context.collection.objects.link(em)
    lo, hi = math.radians(-68), math.radians(228); ob = twist((0, 0, 0), R, 3, 13, .165, M, 1300, "xy", arc=(lo, hi))
    sq = lambda v: Vector((v.x * 1.06, v.y * .86, v.z))
    for o in ob:
        for v in o.data.vertices: v.co = sq(v.co)
    P = lambda a, r=R: sq(Vector((r * math.cos(a), r * math.sin(a), 0)))
    for a, e in ((lo, -1), (hi, 1)):
        t = (P(a + e * .02) - P(a)).normalized(); ob.append(tube("Ferrule", [P(a - e * .05) + t * .5 * k / 8 for k in range(9)], .37, M, 32))
    ob.append(tube("Point", [P(lo - .1 - .32 * k / 30) for k in range(31)], lambda t: .3 * (1 - t) ** .7 + .03, M, 24))
    c = P(hi + .3); t = (P(hi + .32) - P(hi + .28)).normalized(); n = Vector((-t.y, t.x, 0))
    ob.append(tube("Eye", [c + t * .62 * math.cos(a) + n * .3 * math.sin(a) for a in [2 * math.pi * k / 48 for k in range(48)]], .11, M, 16, True))
    for o in ob: o.parent = em
    return {"size": (6.6, 5.4, .8), "parts": [em], "lift": 0}


PIECES = {"sac-aiguille": (bag, list(BAG)), "eau-rouge": (lambda c: scent("rouge"), ["rouge"]), "eau-ivoire": (lambda c: scent("ivoire"), ["ivoire"]), "eau-nuit": (lambda c: scent("nuit"), ["nuit"]), "fil-hoops": (hoops, list(METAL)), "fil-ring": (ring, list(METAL)), "fil-cuff": (cuff, list(METAL))}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
