"""
Atelier Dhawi — cinematic hero render (Blender, Cycles, headless-safe).
A rotating amber-glass perfume bottle with a golden cap on a reflective floor,
dark studio lighting in brand tones. Arabic typography is added later in Remotion.

Run:
  blender -b -P scene.py -- <outdir> <res_scale> <samples> <frames>
Defaults: scale=1.0 (720x1280), samples=64, frames=48
"""
import bpy, sys, math, os

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT     = argv[0] if len(argv) > 0 else "/tmp/dhawi_frames"
SCALE   = float(argv[1]) if len(argv) > 1 else 1.0
SAMPLES = int(argv[2]) if len(argv) > 2 else 64
FRAMES  = int(argv[3]) if len(argv) > 3 else 48
os.makedirs(OUT, exist_ok=True)

BASE_W, BASE_H = 720, 1280
W, H = int(BASE_W * SCALE), int(BASE_H * SCALE)

# ---- clean scene ----
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---- render settings: Cycles CPU + denoise ----
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = False  # this Blender build ships without OIDN
# kill fireflies instead of denoising
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.01
scene.cycles.sample_clamp_indirect = 3.0
scene.cycles.blur_glossy = 1.5
scene.cycles.max_bounces = 8
scene.cycles.transmission_bounces = 12
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = False
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"

def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes["Principled BSDF"]

# ---- amber glass bottle (body from a lathe-ish stack of scaled cylinders) ----
def add_bottle():
    # body (slender flacon)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.42, depth=1.5, location=(0,0,0.75))
    body = bpy.context.active_object; body.name = "Body"
    bpy.ops.object.shade_smooth()
    # bevel top/bottom edges
    bm = body.modifiers.new("bev","BEVEL"); bm.width=0.06; bm.segments=4
    # shoulder (taper) — small cone
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.42, radius2=0.15, depth=0.35, location=(0,0,1.675))
    sh = bpy.context.active_object; sh.name="Shoulder"; bpy.ops.object.shade_smooth()
    # neck
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.15, depth=0.30, location=(0,0,2.0))
    nk = bpy.context.active_object; nk.name="Neck"; bpy.ops.object.shade_smooth()

    gm, gb = mat("Glass")
    gb.inputs["Base Color"].default_value = (0.55, 0.22, 0.05, 1)   # amber
    gb.inputs["Transmission Weight"].default_value = 1.0
    gb.inputs["Roughness"].default_value = 0.02
    gb.inputs["IOR"].default_value = 1.46
    for o in (body, sh, nk):
        o.data.materials.append(gm)

    # golden cap
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.185, depth=0.36, location=(0,0,2.33))
    cap = bpy.context.active_object; cap.name="Cap"; bpy.ops.object.shade_smooth()
    cm2 = cap.modifiers.new("bev","BEVEL"); cm2.width=0.025; cm2.segments=3
    cmat, cb = mat("Gold")
    cb.inputs["Base Color"].default_value = (0.86, 0.66, 0.26, 1)
    cb.inputs["Metallic"].default_value = 1.0
    cb.inputs["Roughness"].default_value = 0.18
    cap.data.materials.append(cmat)

    # liquid inside (fills ~70%)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.38, depth=1.05, location=(0,0,0.55))
    liq = bpy.context.active_object; liq.name="Liquid"; bpy.ops.object.shade_smooth()
    lmat, lb = mat("Liquid")
    lb.inputs["Base Color"].default_value = (0.45, 0.16, 0.03, 1)
    lb.inputs["Transmission Weight"].default_value = 1.0
    lb.inputs["Roughness"].default_value = 0.0
    lb.inputs["IOR"].default_value = 1.47
    liq.data.materials.append(lmat)

    parts = [body, sh, nk, cap, liq]
    # group under an empty to rotate together
    bpy.ops.object.empty_add(location=(0,0,0)); pivot = bpy.context.active_object; pivot.name="Pivot"
    for o in parts:
        o.parent = pivot
    return pivot

pivot = add_bottle()

# ---- reflective floor ----
bpy.ops.mesh.primitive_plane_add(size=40, location=(0,0,0))
floor = bpy.context.active_object
fm, fb = mat("Floor")
fb.inputs["Base Color"].default_value = (0.02, 0.015, 0.01, 1)
fb.inputs["Roughness"].default_value = 0.18
fb.inputs["Metallic"].default_value = 0.0
floor.data.materials.append(fm)

# ---- world: dark warm gradient ----
world = bpy.data.worlds.new("W"); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.03, 0.02, 0.015, 1)
bg.inputs["Strength"].default_value = 0.35

def area_light(name, loc, rot, energy, size, color):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy=energy; ld.size=size; ld.color=color
    lo = bpy.data.objects.new(name, ld); lo.location=loc; lo.rotation_euler=rot
    bpy.context.collection.objects.link(lo); return lo

# key (warm, from upper right), rim (cool-gold from behind), fill (soft)
area_light("Key",  (3.2, -2.0, 4.2), (math.radians(-35), math.radians(20), math.radians(10)), 1700, 4.0, (1.0,0.85,0.65))
area_light("Rim",  (-2.6, 3.2, 3.6), (math.radians(55), math.radians(-25), math.radians(0)),  2000, 2.4, (1.0,0.78,0.4))
area_light("Fill", (-3.0, -2.5, 2.2),(math.radians(-25), math.radians(-30), math.radians(0)), 350, 5.0, (0.6,0.5,0.45))

# ---- camera ----
cam_d = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cam_d)
bpy.context.collection.objects.link(cam); scene.camera = cam
# pulled back + up, pointing slightly down; bottle sits lower-center with headroom for text
cam.location = (0.0, -6.0, 2.35)
cam.rotation_euler = (math.radians(82), 0, 0)
cam_d.lens = 72
cam_d.dof.use_dof = True
cam_d.dof.focus_distance = 6.0
cam_d.dof.aperture_fstop = 3.5
cam_d.shift_y = -0.12  # push subject down in frame, leave top third for Arabic type

# ---- animate: slow turntable of the bottle ----
scene.frame_start = 1
scene.frame_end = FRAMES
pivot.rotation_euler = (0,0,0)
pivot.keyframe_insert("rotation_euler", frame=1)
pivot.rotation_euler = (0, 0, math.radians(120))   # partial elegant sweep
pivot.keyframe_insert("rotation_euler", frame=FRAMES)
for fc in pivot.animation_data.action.fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = "SINE"

scene.render.filepath = os.path.join(OUT, "f_")
print(f"[dhawi] rendering {FRAMES} frames @ {W}x{H} samples={SAMPLES} -> {OUT}")
bpy.ops.render.render(animation=True)
print("[dhawi] done")
