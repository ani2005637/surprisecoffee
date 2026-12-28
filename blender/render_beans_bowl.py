"""
Blender script: Roasted coffee beans falling into a handcrafted dark wooden bowl.
100% original procedural geometry + real rigid-body physics simulation.
Zero downloaded 3D models.
Run: blender --background --python blender/render_beans_bowl.py
"""
import math
import os
import random
import bpy
import bmesh
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT, "blender", "out_beans")
os.makedirs(OUT_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

engines = {e.identifier for e in scene.render.bl_rna.properties["engine"].enum_items}
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 120
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.path.join(OUT_DIR, "frame_")
scene.view_settings.view_transform = "AgX" if "AgX" in {i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items} else "Filmic"

# Warm cream/stone studio world (subtle fill so key light creates crisp appetizing shadows)
world = bpy.data.worlds.new("BeansWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.86, 0.77, 0.62, 1.0)
    bg.inputs["Strength"].default_value = 0.28

# Ensure rigid body world exists
bpy.ops.rigidbody.world_add()
if hasattr(scene.rigidbody_world, "substeps_per_frame"):
    scene.rigidbody_world.substeps_per_frame = 10
scene.rigidbody_world.solver_iterations = 20

# Warm stone slab table with subtle procedural grain
bpy.ops.mesh.primitive_plane_add(size=30.0, location=(0.0, 0.0, 0.0))
table = bpy.context.active_object
table.name = "StoneTable"
tmat = bpy.data.materials.new("StoneMat")
tmat.use_nodes = True
t_nt = tmat.node_tree
tbsdf = t_nt.nodes.get("Principled BSDF")
tbsdf.inputs["Base Color"].default_value = (0.80, 0.69, 0.54, 1.0)
tbsdf.inputs["Roughness"].default_value = 0.78
tnoise = t_nt.nodes.new("ShaderNodeTexNoise")
tnoise.inputs["Scale"].default_value = 26.0
tnoise.inputs["Detail"].default_value = 8.0
tbump = t_nt.nodes.new("ShaderNodeBump")
tbump.inputs["Strength"].default_value = 0.08
t_nt.links.new(tnoise.outputs["Fac"], tbump.inputs["Height"])
t_nt.links.new(tbump.outputs["Normal"], tbsdf.inputs["Normal"])
table.data.materials.append(tmat)
bpy.ops.rigidbody.object_add()
table.rigid_body.type = "PASSIVE"
table.rigid_body.collision_shape = "BOX"

# Handcrafted dark walnut wooden bowl (lathe profile spun around Z)
profile = [
    (0.0, 0.02), (0.85, 0.02), (1.15, 0.16), (1.42, 0.45),
    (1.58, 0.82), (1.64, 1.08), (1.50, 1.08), (1.42, 0.80),
    (1.24, 0.46), (0.96, 0.22), (0.60, 0.14), (0.0, 0.14),
]
bm = bmesh.new()
verts = [bm.verts.new((r, 0.0, z)) for r, z in profile]
edges = [bm.edges.new((verts[i], verts[i + 1])) for i in range(len(verts) - 1)]
bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=64)
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.002)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
bowl_mesh = bpy.data.meshes.new("WoodBowlMesh")
bm.to_mesh(bowl_mesh)
bm.free()
for p in bowl_mesh.polygons:
    p.use_smooth = True
bowl = bpy.data.objects.new("WoodBowl", bowl_mesh)
bpy.context.collection.objects.link(bowl)
bmat = bpy.data.materials.new("DarkWoodMat")
bmat.use_nodes = True
b_nt = bmat.node_tree
bbsdf = b_nt.nodes.get("Principled BSDF")
bnoise = b_nt.nodes.new("ShaderNodeTexNoise")
bnoise.inputs["Scale"].default_value = 14.0
bnoise.inputs["Detail"].default_value = 10.0
bnoise.inputs["Distortion"].default_value = 1.4
bmap = b_nt.nodes.new("ShaderNodeMapRange")
bmap.inputs["From Min"].default_value = 0.25
bmap.inputs["From Max"].default_value = 0.78
bmap.inputs["To Min"].default_value = 0.0
bmap.inputs["To Max"].default_value = 1.0
bmix = b_nt.nodes.new("ShaderNodeMix")
bmix.data_type = "RGBA"
bmix.inputs[6].default_value = (0.032, 0.013, 0.006, 1.0)
bmix.inputs[7].default_value = (0.088, 0.038, 0.016, 1.0)
b_nt.links.new(bnoise.outputs["Fac"], bmap.inputs["Value"])
b_nt.links.new(bmap.outputs["Result"], bmix.inputs[0])
b_nt.links.new(bmix.outputs[2], bbsdf.inputs["Base Color"])
bbsdf.inputs["Roughness"].default_value = 0.38
bbump = b_nt.nodes.new("ShaderNodeBump")
bbump.inputs["Strength"].default_value = 0.14
b_nt.links.new(bnoise.outputs["Fac"], bbump.inputs["Height"])
b_nt.links.new(bbump.outputs["Normal"], bbsdf.inputs["Normal"])
bowl.data.materials.append(bmat)
bpy.context.view_layer.objects.active = bowl
bowl.select_set(True)
bpy.ops.rigidbody.object_add()
bowl.rigid_body.type = "PASSIVE"
bowl.rigid_body.collision_shape = "MESH"
bowl.rigid_body.friction = 0.65
bowl.select_set(False)

# Procedural roasted coffee bean mesh (fuller oval dome + crisp central S-crease)
def create_bean_mesh():
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=1.0)
    for v in bm.verts:
        x = v.co.x * 0.21
        y = v.co.y * 0.145
        z = v.co.z * 0.12
        if z < 0:
            z *= 0.45
        crease_y = math.sin(x * 11.0) * 0.016
        dist = abs(y - crease_y)
        if z < 0.02 and dist < 0.036:
            z += (0.036 - dist) * 0.95
        elif z > 0.01 and dist < 0.028:
            z -= (0.028 - dist) * 0.78
        v.co = (x, y, z)
    m = bpy.data.meshes.new("CoffeeBeanMesh")
    bm.to_mesh(m)
    bm.free()
    for p in m.polygons:
        p.use_smooth = True
    return m

bean_mesh = create_bean_mesh()
bean_mat = bpy.data.materials.new("RoastedBeanMat")
bean_mat.use_nodes = True
bn_nt = bean_mat.node_tree
bn_bsdf = bn_nt.nodes.get("Principled BSDF")
bn_bsdf.inputs["Base Color"].default_value = (0.028, 0.010, 0.004, 1.0)  # deep espresso roast
bn_bsdf.inputs["Roughness"].default_value = 0.30
bn_noise = bn_nt.nodes.new("ShaderNodeTexNoise")
bn_noise.inputs["Scale"].default_value = 42.0
bn_bump = bn_nt.nodes.new("ShaderNodeBump")
bn_bump.inputs["Strength"].default_value = 0.12
bn_nt.links.new(bn_noise.outputs["Fac"], bn_bump.inputs["Height"])
bn_nt.links.new(bn_bump.outputs["Normal"], bn_bsdf.inputs["Normal"])
bean_mesh.materials.append(bean_mat)

# Spawn 145 staggered falling roasted beans so bowl fills AND stream falls across the whole 5s loop
rng = random.Random(42)
for i in range(145):
    bo = bpy.data.objects.new(f"Bean_{i:03d}", bean_mesh)
    bpy.context.collection.objects.link(bo)
    angle = rng.uniform(0, math.tau)
    # First 55 settle tightly as bowl bed; rest pour continuously in a tight center stream
    radius = rng.uniform(0.0, 0.85) if i < 55 else rng.uniform(0.0, 0.36)
    z_height = (1.1 + i * 0.055) if i < 55 else (2.4 + (i - 55) * 0.22 + rng.uniform(-0.08, 0.12))
    bo.location = (math.cos(angle) * radius, math.sin(angle) * radius, z_height)
    bo.rotation_euler = (rng.uniform(0, math.tau), rng.uniform(0, math.tau), rng.uniform(0, math.tau))
    sc = rng.uniform(0.9, 1.16)
    bo.scale = (sc, sc, sc)
    bpy.context.view_layer.objects.active = bo
    bo.select_set(True)
    bpy.ops.rigidbody.object_add()
    bo.rigid_body.mass = 0.09
    bo.rigid_body.friction = 0.62
    bo.rigid_body.restitution = 0.15
    bo.select_set(False)

# Warm cinematic directional window lighting
def add_area(name, loc, target, energy, color, size):
    ldata = bpy.data.lights.new(name=name, type="AREA")
    ldata.energy = energy
    ldata.color = color
    ldata.size = size
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    bpy.context.collection.objects.link(lobj)
    lobj.location = loc
    lobj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

add_area("KeyLight", (-5.2, -3.8, 5.4), (0, 0, 0.9), 420, (1.0, 0.92, 0.78), 3.6)
add_area("FillLight", (4.8, -2.5, 2.8), (0, 0, 0.8), 90, (1.0, 0.88, 0.70), 5.0)
add_area("RimLight", (1.8, 4.4, 4.6), (0, 0, 1.0), 260, (0.98, 0.80, 0.48), 2.8)

# Camera pulled back cleanly to frame full bowl AND falling bean stream
cdata = bpy.data.cameras.new("Camera")
cdata.lens = 45
cobj = bpy.data.objects.new("Camera", cdata)
bpy.context.collection.objects.link(cobj)
scene.camera = cobj

for frame, loc in [(1, (0.0, -6.8, 3.25)), (60, (0.45, -6.5, 3.12)), (120, (0.0, -6.8, 3.25))]:
    cobj.location = loc
    cobj.rotation_euler = (Vector((0.0, 0.0, 1.25)) - cobj.location).to_track_quat("-Z", "Y").to_euler()
    cobj.keyframe_insert(data_path="location", frame=frame)
    cobj.keyframe_insert(data_path="rotation_euler", frame=frame)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "blender", "beans_bowl.blend"))
# Bake rigid body physics so all 120 frames animate cleanly in background mode
scene.rigidbody_world.point_cache.frame_start = 1
scene.rigidbody_world.point_cache.frame_end = 120
with bpy.context.temp_override(scene=scene):
    bpy.ops.ptcache.bake_all(bake=True)
if os.environ.get("TEST_ONLY") == "1":
    scene.frame_set(75)
    scene.render.filepath = os.path.join(OUT_DIR, "test_beans.png")
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
print("BEANS_RENDER_DONE", OUT_DIR)
