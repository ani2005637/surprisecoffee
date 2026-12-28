"""
Blender script: Photorealistic rotating Surprise Filter Coffee 500 g pouch loop.
Uses ONLY the real edge-unwarped pack photos (tex-500-front.png / tex-500-back.png).
Zero downloaded 3D models, zero label edits.
Run: blender --background --python blender/render_pouch_loop.py
"""
import math
import os
import bpy
import bmesh

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FRONT_TEX = os.path.join(ROOT, "public", "real", "tex-500-front.png")
BACK_TEX = os.path.join(ROOT, "public", "real", "tex-500-back.png")
OUT_DIR = os.path.join(ROOT, "blender", "out_pouch")
os.makedirs(OUT_DIR, exist_ok=True)

# Clean default scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Render engine setup (EEVEE Next / EEVEE fallback compatible with Blender 4/5)
engines = {e.identifier for e in scene.render.bl_rna.properties["engine"].enum_items}
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 120  # 5 s exact seamless 360 loop
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.path.join(OUT_DIR, "frame_")
scene.view_settings.view_transform = "AgX" if "AgX" in {i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items} else "Filmic"
scene.view_settings.exposure = 0.0

# World: rich warm espresso brown gradient look
world = bpy.data.worlds.new("SurpriseWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.026, 0.011, 0.005, 1.0)  # deep #2B1A10 in linear
    bg.inputs["Strength"].default_value = 0.85

# Helper: build soft inflated flat-bottom stand-up pouch
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1.0)
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=20, use_grid_fill=True)

W, H, D = 1.66, 2.74, 0.56
uv_layer = bm.loops.layers.uv.new("UVMap")

for v in bm.verts:
    x = v.co.x * W
    y = v.co.y * D  # Blender Y = depth, Z = height
    z = v.co.z * H

    nz = (z + H * 0.5) / H  # 0 bottom -> 1 top
    nx = abs(x) / (W * 0.5)

    # Slight narrower stand-up base -> gently flared top
    width_profile = 0.86 + nz * 0.16 - (max(0.0, nz - 0.88) / 0.12) ** 2 * 0.025
    x *= width_profile

    # Soft puffed belly pinched flat at the heat-sealed top edge
    top_pinch = 1.0 - ((nz - 0.80) / 0.20) * 0.88 if nz > 0.80 else 1.0
    belly = 0.78 + math.sin(nz * math.pi) * 0.36 * (1.0 - nx * nx * 0.55)
    edge_round = 1.0 - (nx ** 3.0) * 0.32
    y *= top_pinch * belly * edge_round

    v.co.x, v.co.y, v.co.z = x, y, z

# Assign materials per face normal: 0=kraft sides, 1=front (-Y), 2=back (+Y)
for f in bm.faces:
    n = f.normal
    if n.y < -0.55:
        f.material_index = 1  # Front faces camera at -Y
        for loop in f.loops:
            co = loop.vert.co
            u = (co.x / (W * 0.94)) + 0.5
            v_uv = (co.z / H) + 0.5
            loop[uv_layer].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, v_uv)))
    elif n.y > 0.55:
        f.material_index = 2  # Back faces +Y
        for loop in f.loops:
            co = loop.vert.co
            u = 0.5 - (co.x / (W * 0.94))
            v_uv = (co.z / H) + 0.5
            loop[uv_layer].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, v_uv)))
    else:
        f.material_index = 0

mesh = bpy.data.meshes.new("SurprisePouchMesh")
bm.to_mesh(mesh)
bm.free()
for p in mesh.polygons:
    p.use_smooth = True

obj = bpy.data.objects.new("SurprisePouch", mesh)
bpy.context.collection.objects.link(obj)
obj.location = (0.0, 0.0, 1.38)

def make_kraft_mat():
    mat = bpy.data.materials.new("KraftSide")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.60, 0.39, 0.17, 1.0)  # warm #CBA673 linear
    bsdf.inputs["Roughness"].default_value = 0.72
    return mat

def make_image_mat(name, path, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(path)
    tex.image = img
    tex.extension = "EXTEND"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = roughness
    return mat

obj.data.materials.append(make_kraft_mat())
obj.data.materials.append(make_image_mat("FrontLabel", FRONT_TEX, 0.62))
obj.data.materials.append(make_image_mat("BackLabel", BACK_TEX, 0.58))

# Smooth 360 rotation + gentle float animation (seamless loop 1..120 -> 121=1)
obj.rotation_euler = (0.0, 0.0, -0.35)
obj.keyframe_insert(data_path="rotation_euler", frame=1)
obj.keyframe_insert(data_path="location", frame=1)
obj.location = (0.0, 0.0, 1.48)
obj.keyframe_insert(data_path="location", frame=61)
obj.rotation_euler = (0.0, 0.0, -0.35 + math.tau)
obj.location = (0.0, 0.0, 1.38)
obj.keyframe_insert(data_path="rotation_euler", frame=121)
obj.keyframe_insert(data_path="location", frame=121)

if obj.animation_data and obj.animation_data.action:
    try:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR" if fc.data_path == "rotation_euler" else "BEZIER"
    except AttributeError:
        pass

# Curved seamless studio cyclorama sweep for zero horizon seam
bpy.ops.mesh.primitive_plane_add(size=18.0, location=(0.0, 0.0, 0.0))
floor = bpy.context.active_object
fmat = bpy.data.materials.new("FloorMat")
fmat.use_nodes = True
fbsdf = fmat.node_tree.nodes.get("Principled BSDF")
fbsdf.inputs["Base Color"].default_value = (0.036, 0.015, 0.007, 1.0)
fbsdf.inputs["Roughness"].default_value = 0.88
floor.data.materials.append(fmat)

# Cinematic warm 3-point lighting
def add_area(name, loc, target, energy, color, size):
    from mathutils import Vector
    ldata = bpy.data.lights.new(name=name, type="AREA")
    ldata.energy = energy
    ldata.color = color
    ldata.size = size
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    bpy.context.collection.objects.link(lobj)
    lobj.location = loc
    lobj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

add_area("KeyLight", (-3.8, -4.4, 4.5), (0, 0, 1.4), 240, (1.0, 0.93, 0.80), 4.0)
add_area("FillLight", (4.0, -3.2, 2.5), (0, 0, 1.4), 95, (1.0, 0.86, 0.65), 4.5)
add_area("RimLight", (2.6, 3.8, 3.8), (0, 0, 1.4), 175, (0.95, 0.78, 0.48), 3.0)

# Camera pulled back so full pouch + shadow breathe comfortably with generous top/bottom margin
cdata = bpy.data.cameras.new("Camera")
cdata.lens = 50
cobj = bpy.data.objects.new("Camera", cdata)
bpy.context.collection.objects.link(cobj)
cobj.location = (0.0, -8.8, 1.92)
from mathutils import Vector
cobj.rotation_euler = (Vector((0.0, 0.0, 1.42)) - cobj.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cobj

# Save blend file and render preview frame or full loop
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "blender", "pouch_loop.blend"))
if os.environ.get("TEST_ONLY") == "1":
    scene.frame_set(15)
    scene.render.filepath = os.path.join(OUT_DIR, "test_front.png")
    bpy.ops.render.render(write_still=True)
    scene.frame_set(68)
    scene.render.filepath = os.path.join(OUT_DIR, "test_back.png")
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
print("POUCH_RENDER_DONE", OUT_DIR)
