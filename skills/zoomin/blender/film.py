"""film.py: builds a baked machine in Blender and renders it. It knows nothing about any particular machine.
Run by scripts/film.mjs:  blender -b --factory-startup -P film.py -- job.json"""
import json, math, os, sys, time
import bpy
from mathutils import Matrix, Vector

UNIT = 10.0  # every machine is scaled to this size, so light, blur and mist behave the same for a watch and a ship


def linear(hex_colour):
    parts = [int(hex_colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in parts)


# ---------- materials ----------
class Nodes:
    """A few short words for wiring materials."""
    def __init__(self, tree): self.tree, self.nodes, self.links = tree, tree.nodes, tree.links
    def new(self, kind, **settings):
        node = self.nodes.new(kind)
        for k, v in settings.items(): setattr(node, k, v)
        return node
    def join(self, a, b): self.links.new(a, b)
    def maths(self, op, *values):
        node = self.new('ShaderNodeMath', operation=op)
        for i, v in enumerate(values):
            if isinstance(v, (int, float)): node.inputs[i].default_value = v
            else: self.join(v, node.inputs[i])
        return node.outputs[0]


def solid_material(name, m, turned=None):
    """Named material from the shared list. `turned` gives lathe marks round that axis."""
    mat = bpy.data.materials.new(name); mat.use_nodes = True; n = Nodes(mat.node_tree); b = n.nodes['Principled BSDF']; s = b.inputs
    s['Base Color'].default_value = (*linear(m['color']), 1); s['Metallic'].default_value = m['metal']; s['Roughness'].default_value = m['rough']
    s['Coat Weight'].default_value = m['coat']; s['Coat Roughness'].default_value = .06; s['Transmission Weight'].default_value = m['glass']
    if m['glass'] > .3: s['IOR'].default_value = 1.18 if m['glass'] > .9 else 1.36
    if m.get('soft'): s['Subsurface Weight'].default_value = m['soft']; s['Subsurface Radius'].default_value = (.35, .12, .06); s['Subsurface Scale'].default_value = .25
    if m['glow']: s['Emission Color'].default_value = (*linear(m['color']), 1); s['Emission Strength'].default_value = m['glow']
    if m['grain']:
        where = n.new('ShaderNodeTexCoord').outputs['Object']; fine = n.new('ShaderNodeTexNoise'); fine.inputs['Detail'].default_value = 7; fine.inputs['Scale'].default_value = 5
        if turned and m['metal'] > .5:
            xyz = n.new('ShaderNodeSeparateXYZ'); n.join(where, xyz.inputs[0]); i = 'xyz'.index(turned); across = [xyz.outputs[k] for k in range(3) if k != i]
            r = n.maths('SQRT', n.maths('ADD', n.maths('MULTIPLY', across[0], across[0]), n.maths('MULTIPLY', across[1], across[1])))
            v = n.new('ShaderNodeCombineXYZ'); n.join(n.maths('MULTIPLY', r, 9), v.inputs[0]); n.join(n.maths('MULTIPLY', xyz.outputs[i], 9), v.inputs[1]); n.join(v.outputs[0], fine.inputs['Vector']); s['Anisotropic'].default_value = .45
        else: n.join(where, fine.inputs['Vector'])
        big = n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = 1.1; big.inputs['Detail'].default_value = 5; n.join(where, big.inputs['Vector'])
        uneven = n.maths('ADD', n.maths('MULTIPLY', n.maths('SUBTRACT', big.outputs[0], .5), m['grain'] * .8), n.maths('MULTIPLY', n.maths('SUBTRACT', fine.outputs[0], .5), m['grain'] * .5))
        n.join(n.maths('MAXIMUM', n.maths('ADD', uneven, m['rough']), .03), s['Roughness'])
        bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = min(1, m['grain'] * .7); bump.inputs['Distance'].default_value = .012; n.join(fine.outputs[0], bump.inputs['Height']); n.join(bump.outputs[0], s['Normal'])
    return mat


def glow_material(name, colour, power):
    mat = bpy.data.materials.new(name); mat.use_nodes = True; n = Nodes(mat.node_tree); n.nodes.clear(); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*colour, 1); e.inputs[1].default_value = power
    n.join(e.outputs[0], n.new('ShaderNodeOutputMaterial').inputs[0]); return mat


def fire_material(name, radius, reach):
    """Burning gas that spreads from the part's origin. Driven by three values: front, level, time."""
    mat = bpy.data.materials.new(name); mat.use_nodes = True; n = Nodes(mat.node_tree); n.nodes.clear(); value = {}
    for k in ('front', 'level', 'time'): value[k] = n.new('ShaderNodeValue', name=k).outputs[0]
    where = n.new('ShaderNodeNewGeometry').outputs['Position']; start = n.new('ShaderNodeObjectInfo').outputs['Location']; far = n.new('ShaderNodeVectorMath', operation='DISTANCE'); n.join(where, far.inputs[0]); n.join(start, far.inputs[1])
    noise = n.new('ShaderNodeTexNoise', noise_dimensions='4D'); noise.inputs['Scale'].default_value = 3.6 / radius; noise.inputs['Detail'].default_value = 7; noise.inputs['Roughness'].default_value = .6; noise.inputs['Distortion'].default_value = 1.1; n.join(where, noise.inputs['Vector']); n.join(n.maths('MULTIPLY', value['time'], 1.1), noise.inputs['W']); wild = noise.outputs[0]
    edge = n.maths('ADD', n.maths('SUBTRACT', n.maths('MULTIPLY', value['front'], reach * 1.25), far.outputs['Value']), n.maths('MULTIPLY', n.maths('SUBTRACT', wild, .5), radius * .8)); edge = n.maths('MINIMUM', n.maths('MAXIMUM', n.maths('MULTIPLY', edge, 3 / radius), 0), 1)
    heat = n.maths('MULTIPLY', edge, n.maths('POWER', n.maths('MAXIMUM', n.maths('MULTIPLY', n.maths('SUBTRACT', wild, .42), 3.9), 0), 2.1))
    ramp = n.new('ShaderNodeValToRGB'); n.join(heat, ramp.inputs[0]); e = ramp.color_ramp.elements; e[0].color = (.35, .02, 0, 1); e[1].color = (1, .8, .42, 1); mid = e.new(.35); mid.color = (1, .22, .03, 1)
    glow = n.new('ShaderNodeEmission'); n.join(ramp.outputs[0], glow.inputs[0]); n.join(n.maths('MULTIPLY', n.maths('MULTIPLY', heat, value['level']), 5 / radius), glow.inputs[1]); n.join(glow.outputs[0], n.new('ShaderNodeOutputMaterial').inputs['Volume']); return mat


# ---------- parts ----------
def build_mesh(shape, scale):
    me = bpy.data.meshes.new('shape'); me.from_pydata([[c * scale for c in p] for p in shape['v']], [], shape['f']); me.update()
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    cut = set(shape['cut'])
    if cut: me.polygons.foreach_set('material_index', [1 if i in cut else 0 for i in range(len(me.polygons))])
    if len(shape['n']) == len(me.loops): me.normals_split_custom_set(shape['n'])
    return me


def edge_lines(shape, scale, width, material):
    """Every edge as a very thin rod, for the mesh look."""
    c = bpy.data.curves.new('lines', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = width; c.bevel_resolution = 0; c.materials.append(material); e = shape['e']
    for i in range(0, len(e), 6): s = c.splines.new('POLY'); s.points.add(1); s.points[0].co = (e[i] * scale, e[i + 1] * scale, e[i + 2] * scale, 1); s.points[1].co = (e[i + 3] * scale, e[i + 4] * scale, e[i + 5] * scale, 1)
    return c


class Film:
    def __init__(self, job):
        self.job, self.data = job, json.load(open(job['bake'])); d = self.data; self.scale = UNIT / d['size']; self.look = job['look']
        bpy.ops.wm.read_factory_settings(use_empty=True); self.scene = bpy.context.scene; bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
        self.parts, self.last = {}, {}; self.make_parts(); self.studio(); self.make_camera(); self.settings()

    def make_parts(self):
        shapes = [build_mesh(s, self.scale) for s in self.data['shapes']]; mats = {}; clay = solid_material('clay', dict(color='#bdbab4', metal=0, rough=.7, coat=0, glass=0, glow=0, grain=.05)); dark = self.data['mood'] != 'paper'
        paper = glow_material('sheet', (.010, .013, .019) if dark else (.80, .82, .85), 1); lines = glow_material('ink', (.70, .84, 1) if dark else (.03, .09, .24), 1.3 if dark else 1); drawn = {}
        for p in self.data['parts']:
            me = shapes[p['shape']]; raw = self.data['shapes'][p['shape']]
            if p['fire'] or p['glows'] or p['swarm'] or p['soft']: me = me.copy()
            if p['soft']:
                if me.has_custom_normals: self.plain_normals(me)
            ob = bpy.data.objects.new(p['id'], me); self.scene.collection.objects.link(ob); ob.rotation_mode = 'QUATERNION'; it = dict(ob=ob, p=p); self.parts[p['id']] = it; me.materials.clear() if p['fire'] else None
            if p['soft']: it['rest_co'] = [c * self.scale for q in raw['v'] for c in q]
            if p['fire']:
                r = max(math.hypot(v[0], v[1]) for v in raw['v']) * self.scale; reach = max(math.dist(v, (0, 0, 0)) for v in raw['v']) * self.scale; it['fire'] = fire_material(p['id'], r, reach); me.materials.append(it['fire'])
                lamp = bpy.data.lights.new(p['id'], 'POINT'); lamp.color = (1, .42, .12); lamp.shadow_soft_size = r * .3; lo = bpy.data.objects.new(p['id'] + '-light', lamp); lo.visible_camera = lo.visible_glossy = lo.visible_transmission = False; self.scene.collection.objects.link(lo); it['lamp'] = lo; it['r'] = r; continue
            if self.look == 'mesh' and not p['backdrop']:
                self.wear(ob, [paper]); k = p['shape']
                if p['soft']:
                    cu = edge_lines(raw, self.scale, UNIT * .0007, lines); it['ei'] = raw.get('ei') or []
                else:
                    if k not in drawn: drawn[k] = edge_lines(raw, self.scale, UNIT * .0007, lines)
                    cu = drawn[k]
                ln = bpy.data.objects.new(p['id'] + '-lines', cu); ln.parent = ob; self.scene.collection.objects.link(ln); it['lines'] = ln; ob.hide_render = p['material']['glass'] > .3; continue
            if self.look == 'clay': self.wear(ob, [clay]); ob.hide_render = p['material']['glass'] > .9; continue
            key = (p['material']['name'], raw['turned'], p['id'] if p['glows'] else '')
            if key not in mats: mats[key] = solid_material(p['material']['name'], p['material'], raw['turned'])
            if p['cutMaterial']['name'] not in mats: mats[p['cutMaterial']['name']] = solid_material(p['cutMaterial']['name'], p['cutMaterial'])
            self.wear(ob, [mats[key], mats[p['cutMaterial']['name']]]); it['mat'] = mats[key]
            if p['swarm']: it['base'] = [Vector(v) * self.scale for v in raw['v']]; it['faces'] = raw['f']

    def plain_normals(self, me):
        """Fixed shading does not suit a shape that changes, so let Blender work it out."""
        a = me.attributes.get('custom_normal')
        if a: me.attributes.remove(a)

    def wear(self, ob, materials):
        while len(ob.data.materials) < len(materials): ob.data.materials.append(None)
        for i, m in enumerate(materials): ob.material_slots[i].link = 'OBJECT'; ob.material_slots[i].material = m

    # ---------- light ----------
    def area(self, name, place, size, power, colour, tall=None):
        """place: in machine sizes from the middle of the machine"""
        l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.color = colour; l.shape = 'RECTANGLE'; l.size = size * UNIT; l.size_y = (tall or size) * UNIT; o = bpy.data.objects.new(name, l); self.scene.collection.objects.link(o)
        o.location = self.middle + Vector(place) * UNIT; o.rotation_euler = (self.middle - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = o.visible_transmission = False

    def studio(self):
        d = self.data; self.middle = Vector(d['centre']) * self.scale; mood = d['mood']; w = bpy.data.worlds.new('world'); self.scene.world = w; w.use_nodes = True; n = Nodes(w.node_tree); back = n.nodes['Background']; colour = linear(d['back']); back.inputs[0].default_value = (*colour, 1)
        if mood == 'space': return self.space(n, back)
        if self.look == 'mesh': return
        self.reflections(n, back, .8 if mood == 'night' else 1)
        if mood == 'paper': self.area('key', (-.7, -1, 1.3), .7, 420, (1, .97, .93)); self.area('top', (0, .1, 1.7), 1.1, 330, (1, 1, 1)); self.area('side', (1.4, -.3, .6), .5, 170, (.86, .92, 1), 1.1)
        else: self.area('key', (-.42, -.95, .95), .55, 540, (1, .93, .84)); self.area('top', (.1, .05, 1.2), .72, 330, (.86, .92, 1), .26); self.area('warm rim', (1, .55, .5), .25, 690, (1, .5, .2), .9); self.area('cool rim', (-.92, .64, .55), .22, 540, (.36, .56, 1), .9)
        self.floor(colour, mood)

    def reflections(self, n, back, power):
        """Tall soft panels that only shiny surfaces can see. The camera sees a plain background."""
        co = n.new('ShaderNodeTexCoord'); xyz = n.new('ShaderNodeSeparateXYZ'); n.join(co.outputs['Generated'], xyz.inputs[0]); wave = n.maths('SINE', n.maths('MULTIPLY', n.maths('ARCTAN2', xyz.outputs[1], xyz.outputs[0]), 2.5))
        def ramp(source, a, ca, b, cb): r = n.new('ShaderNodeValToRGB'); n.join(source, r.inputs[0]); e = r.color_ramp.elements; e[0].position, e[0].color, e[1].position, e[1].color = a, (*ca, 1), b, (*cb, 1); return r.outputs[0]
        bars = ramp(wave, .52, (.02, .026, .04), .86, (1.5, 1.42, 1.3)); high = ramp(xyz.outputs[2], 0, (.12, .12, .13), .75, (1.3, 1.36, 1.5)); mix = n.new('ShaderNodeMixRGB', blend_type='ADD'); mix.inputs[0].default_value = .3; n.join(bars, mix.inputs[1]); n.join(high, mix.inputs[2])
        shine = n.new('ShaderNodeBackground'); n.join(mix.outputs[0], shine.inputs[0]); shine.inputs[1].default_value = power; choose = n.new('ShaderNodeMixShader'); n.join(n.new('ShaderNodeLightPath').outputs['Is Glossy Ray'], choose.inputs[0]); n.join(back.outputs[0], choose.inputs[1]); n.join(shine.outputs[0], choose.inputs[2]); n.join(choose.outputs[0], n.nodes['World Output'].inputs[0])

    def floor(self, colour, mood):
        """A floor that fades into the background, so there is no horizon line."""
        if not self.data['floor']: return
        z = self.data['lo'][2] * self.scale - .004; r = UNIT * 60; me = bpy.data.meshes.new('floor'); me.from_pydata([(-r, -r, z), (r, -r, z), (r, r, z), (-r, r, z)], [], [(0, 1, 2, 3)]); ob = bpy.data.objects.new('floor', me); self.scene.collection.objects.link(ob)
        mat = solid_material('floor', dict(color=self.data['back'], metal=0, rough=.55 if mood == 'paper' else .24, coat=0 if mood == 'paper' else .4, glass=0, glow=0, grain=.08)); me.materials.append(mat); n = Nodes(mat.node_tree)
        far = n.new('ShaderNodeVectorMath', operation='DISTANCE'); n.join(n.new('ShaderNodeNewGeometry').outputs['Position'], far.inputs[0]); far.inputs[1].default_value = (self.middle.x, self.middle.y, z); ease = n.new('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); ease.inputs[1].default_value = UNIT * .7; ease.inputs[2].default_value = UNIT * 2.8; n.join(far.outputs['Value'], ease.inputs[0])
        e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*colour, 1); m = n.new('ShaderNodeMixShader'); n.join(ease.outputs[0], m.inputs[0]); n.join(n.nodes['Principled BSDF'].outputs[0], m.inputs[1]); n.join(e.outputs[0], m.inputs[2]); n.join(m.outputs[0], n.nodes['Material Output'].inputs[0])

    def space(self, n, back):
        """One far sun and faint stars, as it is out there."""
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = 4.2; l.angle = .0093; o = bpy.data.objects.new('sun', l); self.scene.collection.objects.link(o); o.rotation_euler = (-Vector(self.data['sun'])).to_track_quat('-Z', 'Y').to_euler()
        star = n.new('ShaderNodeTexVoronoi'); star.inputs['Scale'].default_value = 210; n.join(n.new('ShaderNodeTexCoord').outputs['Generated'], star.inputs['Vector']); dot = n.maths('POWER', n.maths('MAXIMUM', n.maths('SUBTRACT', 1, n.maths('MULTIPLY', star.outputs['Distance'], 9)), 0), 3); pick = n.new('ShaderNodeSeparateColor'); n.join(star.outputs['Color'], pick.inputs[0])
        n.join(n.maths('ADD', n.maths('MULTIPLY', dot, n.maths('POWER', pick.outputs[0], 14)), .0006), back.inputs[1]); back.inputs[0].default_value = (1, 1, 1, 1)

    # ---------- camera and quality ----------
    def make_camera(self):
        c = bpy.data.cameras.new('camera'); self.cam = bpy.data.objects.new('camera', c); self.scene.collection.objects.link(self.cam); self.scene.camera = self.cam; self.cam.rotation_mode = 'QUATERNION'; c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.clip_start = UNIT * .0006; c.clip_end = UNIT * 300
        l = bpy.data.lights.new('lamp', 'POINT'); l.color = (1, .9, .76); l.shadow_soft_size = .1; self.lamp = bpy.data.objects.new('lamp', l); self.lamp.visible_camera = self.lamp.visible_glossy = self.lamp.visible_transmission = False; self.scene.collection.objects.link(self.lamp)

    def settings(self):
        s, j, d = self.scene, self.job, self.data; r = s.render; r.engine = 'BLENDER_EEVEE' if j['engine'] == 'eevee' else 'CYCLES'; r.resolution_x, r.resolution_y = d['frame']; r.resolution_percentage = j['scale']; r.fps = d['fps']; r.image_settings.file_format = 'PNG'; r.use_persistent_data = True
        flat = self.look == 'mesh'; s.view_settings.view_transform = 'Standard' if flat else 'AgX'; s.view_settings.look = 'None' if flat else 'AgX - Medium High Contrast'; s.view_settings.exposure = d['exposure'] + {'night': .1, 'paper': .45}.get(d['mood'], 0); r.use_motion_blur = not j['still'] and not flat; r.motion_blur_shutter = .28
        if r.engine != 'CYCLES':
            e = s.eevee; e.use_volume_custom_range = True; e.volumetric_start = UNIT * .005; e.volumetric_end = UNIT * 4; return
        c = s.cycles; self.device(c); c.samples = 6 if flat else j['samples']; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = not flat; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 3 if flat else 9; c.diffuse_bounces = 3; c.glossy_bounces = 5; c.transmission_bounces = 8; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False; c.volume_bounces = 0
        if hasattr(c, 'volume_biased'): c.volume_biased = True; c.volume_step_rate = 3

    def device(self, cycles):
        p = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'METAL', 'HIP', 'ONEAPI', 'CUDA'):
            try: p.compute_device_type = kind
            except TypeError: continue
            p.get_devices()
            if any(x.type == kind for x in p.devices):
                for x in p.devices: x.use = x.type == kind
                cycles.device = 'GPU'; print('DEVICE', kind, flush=True); return
        print('DEVICE CPU', flush=True)

    # ---------- one frame ----------
    def put(self, ob, frame, key, **values):
        for k, v in values.items():
            setattr(ob, k, v)
            if key: ob.keyframe_insert(k, frame=frame)

    def place(self, i, key):
        d = self.data; f = d['frames'][i % len(d['frames'])] if d['loop'] else d['frames'][max(0, min(i, len(d['frames']) - 1))]
        for pid, it in self.parts.items():
            m = f['m'].get(pid) or d['rest'][pid]; M = Matrix([m[k::4] for k in range(4)]); at, turn, size = M.decompose(); at = at * self.scale; old = self.last.get(pid); ob = it['ob']
            if old and turn.dot(old) < 0: turn.negate()
            self.last[pid] = turn.copy(); state = f['s'].get(pid, {}); shown = state.get('show', True)
            if it['p']['fire']: self.burn(it, i, key, state.get('fire') or {}, at, turn, size, shown); continue
            moving = key and it['p']['moves']; self.put(ob, i, moving, location=at, rotation_quaternion=turn, scale=size)
            if not key: ob.hide_render = not shown or (self.look != 'real' and it['p']['material']['glass'] > .3); (it.get('lines') or ob).hide_render = not shown or ('lines' not in it and ob.hide_render)
            if it['p']['soft'] and not key: self.reform(it, state.get('form'))
            if it['p']['swarm'] and not key and state.get('points'): self.crowd(it, state['points'])
            if it['p']['glows'] and 'mat' in it and state.get('glow') is not None: b = it['mat'].node_tree.nodes['Principled BSDF'].inputs; b['Emission Color'].default_value = (*linear(it['p']['glowColor']), 1); b['Emission Strength'].default_value = state['glow'] * 2
        self.shoot(i, key, f['c'])

    def burn(self, it, i, key, fire, at, turn, size, shown):
        level = fire.get('level', 0); on = shown and level > .003 and self.look == 'real'; ob, lamp = it['ob'], it['lamp']; self.put(ob, i, key, location=at, rotation_quaternion=turn, scale=size); v = it['fire'].node_tree.nodes
        for k, x in (('front', fire.get('front', 1)), ('level', level), ('time', fire.get('time', i / self.data['fps'] * 1.6))): v[k].outputs[0].default_value = x
        self.put(lamp, i, key, location=at + turn @ Vector((0, 0, -it['r'] * .5 * size[2])))
        if not key: ob.hide_render = not on; lamp.hide_render = not on; lamp.data.energy = level * it['r'] ** 2 * 60

    def reform(self, it, flat):
        """A soft part takes its shape for this frame (or resets to rest when form is omitted)."""
        me = it['ob'].data; co = [c * self.scale for c in flat] if flat else it['rest_co']; want = len(co) // 3
        if len(me.vertices) != want: raise SystemExit(f"{it['p']['id']}: a soft part must keep the same number of points ({len(me.vertices)}, now {want})")
        me.vertices.foreach_set('co', co); me.update()
        if 'lines' in it and it.get('ei'):
            ei, sp = it['ei'], it['lines'].data.splines
            for k in range(min(len(sp), len(ei) // 2)):
                a, b = ei[2 * k] * 3, ei[2 * k + 1] * 3
                sp[k].points[0].co = (co[a], co[a + 1], co[a + 2], 1); sp[k].points[1].co = (co[b], co[b + 1], co[b + 2], 1)

    def crowd(self, it, points):
        """Many small copies as one mesh, moved each frame."""
        base, n = it['base'], len(it['base']); me = it['ob'].data; want = len(points) * n
        if len(me.vertices) != want:
            fs = [[a + k * n for a in q] for k in range(len(points)) for q in it['faces']]
            new = bpy.data.meshes.new('crowd'); new.from_pydata([(0.0, 0.0, 0.0)] * want, [], fs); new.polygons.foreach_set('use_smooth', [True] * len(new.polygons))
            old = me; keep = [s.material for s in it['ob'].material_slots]; it['ob'].data = me = new; self.wear(it['ob'], keep[:1]); bpy.data.meshes.remove(old) if old.users == 0 else None
        sc = self.scale; bxyz = [(b.x, b.y, b.z) for b in base]; co = []
        for p in points:
            s = p[3] if len(p) > 3 else 1; ox, oy, oz = p[0] * sc, p[1] * sc, p[2] * sc
            for bx, by, bz in bxyz: co.extend((ox + bx * s, oy + by * s, oz + bz * s))
        me.vertices.foreach_set('co', co); me.update()

    def shoot(self, i, key, c):
        eye, to = Vector(c[0:3]) * self.scale, Vector(c[3:6]) * self.scale; q = (to - eye).to_track_quat('-Z', 'Y'); q = q @ Matrix.Rotation(math.radians(c[7]), 4, 'Z').to_quaternion(); old = self.last.get('camera')
        if old and q.dot(old) < 0: q.negate()
        self.last['camera'] = q.copy(); self.put(self.cam, i, key, location=eye, rotation_quaternion=q); lens = self.cam.data; self.put(lens, i, key, lens=c[6]); lens.dof.use_dof = c[8] > 0
        if c[8] > 0: lens.dof.focus_distance = (to - eye).length; lens.dof.aperture_fstop = max(.2, 4 / c[8])
        self.lamp.location = eye + q @ Vector((0, .06 * UNIT, .02 * UNIT)); self.lamp.data.energy = c[9] * 40

    def render(self):
        job, out = self.job, self.job['out']; os.makedirs(out, exist_ok=True); started = time.time(); done = 0
        for i in job['frames']:
            path = f"{out}/{i:04}.png"
            if os.path.exists(path) and not job['again']: continue
            if self.scene.render.use_motion_blur:
                if done and done % 24 == 0:
                    for ob in (self.cam, self.cam.data, *[x['ob'] for x in self.parts.values()], *[x['lamp'] for x in self.parts.values() if 'lamp' in x]): ob.animation_data_clear()
                for k in (i - 1, i, i + 1): self.place(k, True)
            self.scene.frame_set(i); self.place(i, False); self.scene.render.filepath = path + '.part.png'; t = time.time(); bpy.ops.render.render(write_still=True); os.replace(path + '.part.png', path); done += 1; print('FRAME', i, round(time.time() - t, 2), flush=True)
        print('DONE', done, round(time.time() - started, 1), flush=True)


if __name__ == '__main__':
    began = time.time(); film = Film(json.load(open(sys.argv[sys.argv.index('--') + 1]))); print('BUILT', len(film.parts), 'parts', round(time.time() - began, 1), flush=True); film.render()
