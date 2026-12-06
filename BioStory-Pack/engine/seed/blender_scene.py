# usage: python b_scene.py W H engine(CYCLES|EEVEE) samples threads outdir frame_indices(csv) [bake_ao]
import bpy, bmesh, json, math, sys, time, os
from mathutils import Vector
W, H, ENGINE, SPP, THR, OUT, IDX = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], sys.argv[7]
BAKE = len(sys.argv) > 8 and sys.argv[8] == 'bake_ao'
S = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'spec.json')))
def B(p): return Vector((p[0], -p[2], p[1]))            # three.js Y-up -> Blender Z-up
def srgb2lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def col(a): return (*[srgb2lin(x) for x in a], 1.0)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def mat(name, color, rough, metal=0.0, coat=0.0, sss=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = col(color); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Scale'].default_value = 0.01
    if emit: b.inputs['Emission Color'].default_value = col(emit); b.inputs['Emission Strength'].default_value = strength
    return m
def link(o): sc.collection.objects.link(o); return o
# torso: lathe capsule, front cut away, thin shell
T = S['torso']; bm = bmesh.new(); prof = []
for i in range(17): a = -math.pi/2 + math.pi/2*i/16; prof.append((T['radius']*math.cos(a), -T['half_len'] + T['radius']*math.sin(a)))
for i in range(17): a = math.pi/2*i/16; prof.append((T['radius']*math.cos(a), T['half_len'] + T['radius']*math.sin(a)))
N = 96; rings = []
for (r, y) in prof:
    rings.append([bm.verts.new(B((r*math.cos(2*math.pi*k/N), y, r*math.sin(2*math.pi*k/N)))) for k in range(N)])
for a, b in zip(rings, rings[1:]):
    for k in range(N): 
        try: bm.faces.new((a[k], a[(k+1)%N], b[(k+1)%N], b[k]))
        except ValueError: pass
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < -T['cut_z']], context='FACES')
me = bpy.data.meshes.new('torso'); bm.to_mesh(me); torso = link(bpy.data.objects.new('torso', me))
for p in me.polygons: p.use_smooth = True
sol = torso.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.006
torso.data.materials.append(mat('skin', T['color'], 0.5, sss=0.15))
# heart
Hh = S['heart']; bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, location=B(Hh['pos'])); heart = bpy.context.object
heart.rotation_euler = (0, -math.radians(Hh['rot_z_deg']), 0); bpy.ops.object.shade_smooth()
heart.data.materials.append(mat('heart', Hh['color'], 0.38, coat=0.3, sss=0.1))
# can (ellipsoid stand-in)
C = S['can']; bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=B(C['pos'])); can = bpy.context.object
can.scale = (C['size'][0]/2, C['size'][2]/2, C['size'][1]/2); bpy.ops.object.shade_smooth()
can.data.materials.append(mat('ti', C['color'], 0.3, metal=0.9))
# lead
L = S['lead']; cu = bpy.data.curves.new('lead', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = L['radius']; cu.bevel_resolution = 4
sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(L['points'])-1)
for bp, p in zip(sp.bezier_points, L['points']): bp.co = B(p); bp.handle_left_type = bp.handle_right_type = 'AUTO'
lead = link(bpy.data.objects.new('lead', cu)); cu.materials.append(mat('lead', L['color'], 0.35, coat=0.5))
tip_mat = mat('tip', [0,0,0], 0.5, emit=S['tip']['emit'], strength=S['tip']['strength'])
bpy.ops.mesh.primitive_uv_sphere_add(radius=S['tip']['radius'], location=B(L['points'][-1])); tip = bpy.context.object; tip.data.materials.append(tip_mat)
# lights + world
for k in ('key', 'fill', 'rim'):
    l = bpy.data.lights.new(k, 'AREA'); l.size = S[k]['size']; l.energy = S[k]['power_w']
    o = link(bpy.data.objects.new(k, l)); o.location = B(S[k]['pos'])
    o.rotation_euler = (Vector((0, 0, 0.05)) - o.location).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = col(S['background']); w.node_tree.nodes['Background'].inputs[1].default_value = 1.4
# camera
Cm = S['camera']; cd = bpy.data.cameras.new('cam'); cam = link(bpy.data.objects.new('cam', cd)); sc.camera = cam
cam.location = B(Cm['pos']); cam.rotation_euler = (B(Cm['target']) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cd.sensor_fit = 'VERTICAL'; cd.angle_y = math.radians(Cm['fov_v_deg'])
cd.dof.use_dof = True; cd.dof.focus_distance = Cm['focus_dist']; cd.dof.aperture_fstop = Cm['fstop']
# render settings
r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = -0.7
r.threads_mode = 'FIXED'; r.threads = THR
if ENGINE == 'CYCLES':
    r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_adaptive_sampling = True
    sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 4
    sc.cycles.use_light_tree = True; sc.cycles.tile_size = 2048
else:
    r.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
    sc.eevee.taa_render_samples = SPP
if BAKE:   # bake AO of the torso into a texture for candidate C (UV = lathe parameterisation via smart project)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.device = 'CPU'
    bpy.context.view_layer.objects.active = torso; torso.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('ao', 1024, 1024); nt = torso.data.materials[0].node_tree; n = nt.nodes.new('ShaderNodeTexImage'); n.image = img; nt.nodes.active = n
    t0 = time.time(); bpy.ops.object.bake(type='AO'); img.filepath_raw = os.path.join(OUT, 'baked_ao_torso.png'); img.file_format = 'PNG'; img.save()
    print('BAKE_S', round(time.time()-t0, 2))
    bpy.ops.object.select_all(action='DESELECT'); torso.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'torso.glb'), use_selection=True, export_apply=True, export_materials='NONE')
    sys.exit(0)
os.makedirs(OUT, exist_ok=True); times = []
for k in [int(x) for x in IDX.split(',')]:
    t = S['frames_t'][k % 3] + (k // 3) * 1.0
    beat = 1 + 0.06 * max(0, math.sin(2*math.pi*1.2*t)) ** 3
    heart.scale = (Hh['scale'][0]*beat, Hh['scale'][2]*beat, Hh['scale'][1]*beat)
    tip_mat.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = S['tip']['strength'] * (0.6 + 0.4*math.cos(2*math.pi*1.2*t))
    r.filepath = os.path.join(OUT, f'f{k}.png'); t0 = time.time(); bpy.ops.render.render(write_still=True); times.append(round(time.time()-t0, 2))
print('RENDER_TIMES', ENGINE, W, H, SPP, THR, times)
