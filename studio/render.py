"""MAISON ROUGE studio, part 2: sets, light and camera.

blender -b -P studio/render.py -- stills [piece[:colour] ...] [--shots a,b] [--preview] [--force]
blender -b -P studio/render.py -- scenes [name ...] [--preview]
blender -b -P studio/render.py -- glb [piece ...]
"""
import bpy, math, os, sys, time
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pieces as P

OUT = os.path.join(P.HERE, "out")
args = sys.argv[sys.argv.index("--") + 1:]; mode = args[0]
PREVIEW, FORCE = "--preview" in args, "--force" in args
only = args[args.index("--shots") + 1].split(",") if "--shots" in args else None
targets = [a for a in args[1:] if not a.startswith("--") and a != (",".join(only) if only else None)]


def renderer(w, h, samples, noise):
    s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles
    pref = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try: pref.compute_device_type = kind; pref.get_devices(); break
        except TypeError: pass
    for d in pref.devices: d.use = d.type != "CPU"
    c.device = "GPU"; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = noise; c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 16; c.transmission_bounces = 16; c.transparent_max_bounces = 16; c.glossy_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 8
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.render.image_settings.file_format = "PNG"


def world(color, power):
    w = bpy.data.worlds.new("W"); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (*P.lin(color), 1); b.inputs[1].default_value = power


def aim(o, look): o.rotation_euler = (Vector(look) - o.location).to_track_quat("-Z", "Y").to_euler()


def softbox(at, look, w, h, power, color="#fff6ea"):
    """`power` is brightness, independent of size."""
    d = bpy.data.lights.new("Box", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = w, h; d.energy = power * w * h * 3.1; d.color = P.lin(color)
    o = bpy.data.objects.new("Box", d); bpy.context.collection.objects.link(o); o.location = at; aim(o, look); return o


def window_sun(at, look, power, size, bars=True, spread=2.2, mullion=True):
    """Late sun through a tall window: a hard key with the shadow of the glazing bars in it."""
    d = bpy.data.lights.new("Sun", "SUN"); d.energy = power; d.angle = math.radians(spread); d.color = P.lin("#ffdcae")
    o = bpy.data.objects.new("Sun", d); bpy.context.collection.objects.link(o); o.location = at; aim(o, look)
    if not bars: return
    M = P.mat("Flag", "#000000", 0, 1); q = o.rotation_euler.to_matrix(); c = Vector(at); X, Y = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0)); s = size; big = s * 12
    def flag(x0, x1, y0, y1):
        f = P.obj("Flag", [c + X * a + Y * b for a, b in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], [(0, 1, 2, 3)], M, None, False); f.visible_camera = f.visible_glossy = f.visible_transmission = f.visible_diffuse = False
    flag(-big, -s, -big, big); flag(s, big, -big, big); flag(-s, s, s * 1.7, big); flag(-s, s, -big, -s * 1.7)
    t = s * .055
    if mullion: flag(-t, t, -s * 1.7, s * 1.7)
    for y in (-.55, .55): flag(-s, s, s * y - t, s * y + t)


def sweep(color, rough=.75, back=40, radius=18, grain=.12):
    """A plaster room: the floor curves up into the wall, with trowel marks if you look for them."""
    n = 28; pts = [(-160, 0)] + [(back - radius + radius * math.sin(math.pi / 2 * i / n), radius - radius * math.cos(math.pi / 2 * i / n)) for i in range(n + 1)] + [(back, 200)]
    vs = [Vector((x, y, z)) for y, z in pts for x in (-220, 220)]; m = P.mat("Plaster", color, 0, rough, spec=.25)
    if grain:
        nn, l, b = P.nodes(m); co = nn.new("ShaderNodeTexCoord"); t = nn.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = .16; t.inputs["Detail"].default_value = 11; t.inputs["Roughness"].default_value = .62; t.inputs["Distortion"].default_value = .7
        bp = nn.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = grain; bp.inputs["Distance"].default_value = 1.2; l.new(co.outputs["Object"], t.inputs["Vector"]); l.new(t.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    return P.obj("Sweep", vs, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)], m)


def stone(w, d, h, at, color="#d9cdb9", turn=0):
    m = P.mat("Stone", color, 0, .55, spec=.35)
    if not m.get("done"):
        m["done"] = True; n, l, b = P.nodes(m); co = n.new("ShaderNodeTexCoord"); t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = .55; t.inputs["Detail"].default_value = 12; t.inputs["Roughness"].default_value = .7
        r = n.new("ShaderNodeValToRGB"); a = P.lin(color); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[0].color = (a[0] * .72, a[1] * .68, a[2] * .62, 1); r.color_ramp.elements[1].position = .62; r.color_ramp.elements[1].color = (*a, 1)
        bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .25; bp.inputs["Distance"].default_value = .06; f = n.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 9; f.inputs["Detail"].default_value = 8
        l.new(co.outputs["Object"], t.inputs["Vector"]); l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs["Base Color"]); l.new(co.outputs["Object"], f.inputs["Vector"]); l.new(f.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    o = P.loft("Stone", P.box_rings(w / 2, d / 2, h, .25, .12), m); o.location = at; o.rotation_euler.z = math.radians(turn); return o


def satin(color, at, size=60, seed=0., amp=1.):
    """Heavy satin lying in folds."""
    n = 260; vs, fs = [], []
    from mathutils import noise
    for j in range(n):
        for i in range(n):
            x, y = (i / (n - 1) - .5) * size, (j / (n - 1) - .5) * size; q = Vector((x * .05 + seed, y * .05, seed)); w = noise.noise(q * 1.3) * 5
            f = noise.noise(Vector((x * .16 + w, y * .035 + w * .35, seed))); g = noise.noise(Vector((x * .07 - w, y * .12 + w * .6, seed + 9)))
            vs.append(Vector((x, y, amp * (2.6 * (1 - abs(f) * 2.2) + 1.5 * (1 - abs(g) * 2)))))
    for j in range(n - 1):
        for i in range(n - 1): a = j * n + i; fs.append((a, a + 1, a + n + 1, a + n))
    m = P.mat("Satin", color, 0, .46, sheen=.5, spec=.42); nn, l, b = P.nodes(m); b.inputs["Anisotropic"].default_value = .75; b.inputs["Sheen Roughness"].default_value = .35
    co = nn.new("ShaderNodeTexCoord"); wv = nn.new("ShaderNodeMapping"); wv.inputs["Scale"].default_value = (22, 2.4, 22); wn = nn.new("ShaderNodeTexNoise"); wn.inputs["Scale"].default_value = 3; wn.inputs["Detail"].default_value = 3
    bp = nn.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .22; bp.inputs["Distance"].default_value = .02; l.new(co.outputs["Object"], wv.inputs[0]); l.new(wv.outputs[0], wn.inputs["Vector"]); l.new(wn.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    o = P.obj("Satin", vs, fs, m); sm = o.modifiers.new("Smooth", "SMOOTH"); sm.iterations = 10; sm.factor = .7; o.location = at; return o


def camera(eye, look, lens, fstop=None, focus=None):
    c = bpy.data.cameras.new("Cam"); o = bpy.data.objects.new("Cam", c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; o.location = eye; aim(o, look); c.lens = lens; c.sensor_width = 36; c.sensor_fit = "AUTO"; c.clip_end = 5000
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or look) - Vector(eye)).length; c.dof.aperture_blades = 9


def orbit(look, dist, turn, up):
    a, b = math.radians(turn), math.radians(up); return (look[0] + dist * math.sin(a) * math.cos(b), look[1] - dist * math.cos(a) * math.cos(b), look[2] + dist * math.sin(b))


def group(turn=0, at=(0, 0, 0)):
    e = bpy.data.objects.new("Turn", None); keep = [o for o in bpy.context.scene.objects if o.parent is None]; bpy.context.collection.objects.link(e)
    for o in keep: o.parent = e
    e.rotation_euler.z = math.radians(turn); e.location = at; return e


# ------------------------------------------------------------------ stills
SHOTS = {"sac-aiguille": ["angle", "front", "side", "detail"], "eau": ["front", "angle"], "fil-hoops": ["pair", "detail"], "fil-ring": ["angle", "detail"], "fil-cuff": ["angle", "detail"]}
shots_of = lambda pid: SHOTS.get(pid) or SHOTS["eau"]


def set_bag(info, shot, colour):
    pale = colour == "ivoire"; world("#efe3d2", .42)
    if shot == "detail":
        group(-24); look = (-1.6, -4.6, 11.6); camera(orbit(look, 48, 6, 10), look, 100, 2.4, (-2.4, -5.8, 11.5))
    else:
        g = group({"angle": -32, "front": 0, "side": -86}[shot], (0, 0, info["lift"])); look = (0, 0, 14.2); camera(orbit(look, 158, 0, 7), look, 118, 8, (0, -3, 12))
    sweep("#b9a288" if pale else "#d8c7ae", .8, 46, 22)          # built after the bag is turned, so the room stays put
    window_sun((-70, -80, 78), (0, 0, 10), 4.2, 30, mullion=False); softbox((-60, -50, 50), (0, 0, 12), 50, 70, 1.5); softbox((70, -20, 34), (0, 0, 12), 16, 80, 2.6); softbox((20, 26, 72), (0, 0, 14), 60, 30, 1.2); softbox((0, -130, 40), (0, 0, 12), 60, 60, .35)


def set_scent(info, shot, pid):
    wall = {"eau-rouge": "#cfa79a", "eau-ivoire": "#d8c7ae", "eau-nuit": "#a98d73"}[pid]
    g = group(0 if shot == "front" else -28, (0, 0, 3.6)); sweep(wall, .8, 26, 12); stone(13, 11, 3.6, (0, .4, 0), "#e2d6c2", 0 if shot == "front" else 10); world("#f3e6d6", .55)
    look = (0, 0, 8.6); camera(orbit(look, 74, 0 if shot == "front" else 8, 5), look, 112, 5.6, (0, -2, 9))
    window_sun((-34, -30, 34), (0, 0, 8), 3.6, 13); softbox((-30, -18, 22), (0, 0, 9), 18, 40, 2.4); softbox((30, 4, 18), (0, 0, 9), 8, 40, 5); softbox((2, 24, 16), (0, 0, 9), 26, 30, 1.6, "#ffeedd"); softbox((0, -70, 26), (0, 0, 9), 30, 40, .5)


def set_jewel(info, shot, pid, colour):
    a = info["parts"]; world("#f6eadb", .35)
    if pid == "fil-hoops":
        if shot == "pair":
            sweep("#d3c0a5", .8, 16, 8); stone(8.5, 6, 2.6, (.3, .3, 0)); a[0].location = (-1.15, .55, 2.6 + 1.66); a[0].rotation_euler = (0, math.radians(8), math.radians(-24)); a[1].location = (1.35, -1.2, 2.6 + 1.66); a[1].rotation_euler = (0, math.radians(-30), math.radians(34))
            look = (.1, -.2, 4.1); camera(orbit(look, 40, 4, 9), look, 118, 5, (1.2, -1.6, 4))
        else:
            satin("#6d0f22", (0, 0, -1.8), 40, 3.4, .55); a[0].location = (-.7, .7, 1.05); a[0].rotation_euler = (math.radians(68), 0, math.radians(20)); a[1].location = (1.3, -1.0, 1.5); a[1].rotation_euler = (math.radians(58), 0, math.radians(-36))
            look = (.3, -.2, 1.0); camera(orbit(look, 32, 0, 48), look, 100, 3.5, (.8, -1, 1.6))
    elif pid == "fil-ring":
        if shot == "angle":
            sweep("#d3c0a5", .8, 12, 6); stone(5, 4.4, 1.5, (0, .2, 0)); a[0].location = (0, 0, 1.5 + 1.08); a[0].rotation_euler = (math.radians(90), math.radians(14), math.radians(38)); look = (0, 0, 2.45); camera(orbit(look, 25, 0, 11), look, 125, 5, (0, -.6, 2.4))
        else:
            satin("#e4d8c4", (0, 0, -1.3), 26, 7.1, .42); a[0].location = (0, 0, .85); a[0].rotation_euler = (math.radians(18), math.radians(-12), 0); look = (0, 0, .8); camera(orbit(look, 18, 0, 38), look, 100, 3.5, (0, -.9, 1))
    else:
        if shot == "angle":
            sweep("#d3c0a5", .8, 20, 10); stone(9.5, 7.5, 1.6, (0, .4, 0)); a[0].location = (0, 0, 1.6 + 2.62); a[0].rotation_euler = (math.radians(90), math.radians(-32), math.radians(-30)); look = (0, 0, 4.0); camera(orbit(look, 52, 0, 9), look, 122, 5.6, (0, -1.6, 4))
        else:
            satin("#6d0f22", (0, 0, -2.0), 40, 12.3, .6); a[0].location = (0, .2, 1.1); a[0].rotation_euler = (math.radians(8), math.radians(5), math.radians(24)); look = (0, -.7, 1.0); camera(orbit(look, 44, 0, 44), look, 105, 4, (0, -2.2, 1.2))
    window_sun((-24, -22, 26), (0, 0, 2), 3.4, 7, shot not in ("detail",)); softbox((-14, -9, 13), (0, 0, 2), 8, 20, 4); softbox((14, 1, 9), (0, 0, 2), 4, 20, 9); softbox((2, 9, 18), (0, 0, 2), 18, 9, 3); softbox((0, -34, 14), (0, 0, 2), 9, 14, 1.2)
    # Dark cards, so the metal has something to be dark against.
    k = P.mat("Card", "#120a08", 0, 1)
    for x in (-7.5, 7.5): c = P.obj("Card", [Vector((x, -16, 0)), Vector((x, -10, 0)), Vector((x, -10, 14)), Vector((x, -16, 14))], [(0, 1, 2, 3)], k, None, False); c.visible_camera = False


def stage(pid, colour, shot):
    info = P.PIECES[pid][0](colour)
    if pid == "sac-aiguille": set_bag(info, shot, colour)
    elif pid.startswith("eau"): set_scent(info, shot, pid)
    else: set_jewel(info, shot, pid, colour)


def stills():
    os.makedirs(OUT, exist_ok=True); w, h = (375, 500) if PREVIEW else (1350, 1800)
    for tg in targets or P.PIECES:
        pid, _, c = tg.partition(":")
        for colour in [c] if c else (P.PIECES[pid][1][:1] if PREVIEW else P.PIECES[pid][1]):
            for shot in only or shots_of(pid):
                path = os.path.join(OUT, ("preview-" if PREVIEW else "") + f"{pid}-{colour}-{shot}.png")
                if os.path.exists(path) and not FORCE and not PREVIEW: continue
                t = time.time(); P.reset(); stage(pid, colour, shot); renderer(w, h, 40 if PREVIEW else 150, .08 if PREVIEW else .02)
                bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True); print(f"ROUGE {pid} {colour} {shot} {time.time() - t:.0f}s", flush=True)


# ------------------------------------------------------------------ campaign pictures
def scene_trio():
    """The three fragrances on stone, late sun."""
    held = []
    for i, k in enumerate(("nuit", "rouge", "ivoire")):
        before = set(bpy.data.objects); mats = set(bpy.data.materials); P.scent(k)
        for m in set(bpy.data.materials) - mats: m.name = f"{k}{m.name}"
        e = bpy.data.objects.new(k, None); bpy.context.collection.objects.link(e)
        for o in set(bpy.data.objects) - before - {e}: o.parent = e
        held.append(e)
    for e, at, turn in zip(held, ((-9.4, 2.2, 2.2), (-.4, -1.2, 4.6), (8.6, 1.4, 2.2)), (20, -10, -24)): e.location = at; e.rotation_euler.z = math.radians(turn)
    sweep("#c79c8c", .8, 34, 16); stone(12, 9, 2.2, (-9.4, 2, 0)); stone(9.5, 9, 4.6, (-.4, -.6, 0)); stone(12, 9, 2.2, (9, 1.6, 0)); world("#f3dfd2", .5)
    camera((7, -112, 15), (3.2, 0, 9.4), 92, 6.3, (0, -2, 9)); window_sun((-60, -46, 50), (2, 4, 8), 4.2, 26); softbox((-44, -20, 30), (0, 0, 9), 26, 50, 2); softbox((44, 4, 24), (0, 0, 9), 10, 50, 5); softbox((0, 30, 20), (0, 0, 9), 50, 34, 1.4); softbox((0, -90, 40), (0, 0, 9), 50, 50, .4)


SCENES = {"trio": (scene_trio, 2400, 1500)}


def scenes():
    os.makedirs(OUT, exist_ok=True)
    for name in targets or SCENES:
        f, w, h = SCENES[name]; q = .25 if PREVIEW else 1; t = time.time(); P.reset(); f(); renderer(int(w * q), int(h * q), 40 if PREVIEW else 260, .08 if PREVIEW else .018)
        bpy.context.scene.render.filepath = os.path.join(OUT, ("preview-" if PREVIEW else "") + f"scene-{name}.png"); bpy.ops.render.render(write_still=True); print(f"ROUGE scene {name} {time.time() - t:.0f}s", flush=True)


def glb():
    P.WEB = True; out = os.path.join(OUT, "glb"); os.makedirs(out, exist_ok=True)
    for pid in targets or ["sac-aiguille", "eau-rouge", "fil-cuff"]:
        P.reset(); info = P.PIECES[pid][0](P.PIECES[pid][1][0])
        if pid == "fil-cuff": info["parts"][0].rotation_euler = (math.radians(90), math.radians(-32), 0)
        for o in [o for o in bpy.data.objects if o.type == "FONT"]:
            o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target="MESH"); o.select_set(False)
        bpy.ops.export_scene.gltf(filepath=os.path.join(out, pid + ".glb"), export_format="GLB", export_apply=True, export_yup=True, export_animations=False, export_lights=False, export_cameras=False); print("ROUGE glb", pid, flush=True)


{"stills": stills, "scenes": scenes, "glb": glb}[mode]()
