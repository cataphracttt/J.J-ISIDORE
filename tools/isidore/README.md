# Isidore models and lighting: how they are built

Everything the Isidore pages show (`assets/isidore-1.glb`, `isidore-2.glb`, `studio-isidore.hdr`) is rebuilt from your Blender exports with the scripts in this folder; running them on `Teacup_render1.glb`, `Fruits_Render.glb` and `HDRI.exr` reproduces the shipped files byte for byte.

Needs python3 with numpy, scipy and opencv-python (bpy only if OpenCV cannot read the EXR), and node with `npm i gltfpack`.

```
# 1. rebuilt normals + front-on orientation (float32 GLB, about 11 / 19 MB) and a cache for step 3
python3 build_iso.py tea    Teacup_render1.glb
python3 build_iso.py fruits Fruits_Render.glb

# 2. low poly, meshopt compressed: Ring 1 / Ring 2 (arguments: tag, error budget in mm per part, parts allowed to merge across normal seams)
export GLTFPACK="node node_modules/gltfpack/cli.js"
python3 lowpoly.py tea    T3 0.013                      # -> out/tea_T3_gp.glb    = ../../assets/isidore-1.glb
python3 lowpoly.py fruits P1 0.02,0.03,0.02,0 0,1       # -> out/fruits_P1_gp.glb = ../../assets/isidore-2.glb  (apple, braided rim, tray body, rings)
# (a full quality file would be: $GLTFPACK -i out/tea_A_f32.glb -o full.glb -cc -vp 16 -vn 12; it is no longer shipped)

# 3. lighting
python3 make_hdr.py HDRI.exr ../../assets/studio-isidore.hdr
```

## What the steps do
- **Why the tray looked bad.** In your decimated meshes a handful of huge triangles (the tea set has 53 of them above 20 mm², holding about 14% of the whole model's surface; edges up to 49 mm) carry the stored vertex normals of the sliver triangles the boolean union left around them. On a mirror-like metal each of them reflects a different wedge of the studio, which shows as starburst patches on the tray top. `isonorm.py` finds the vertices on such triangles, samples the surface densely (the sampling copy is never output), and sets their normal to a Gaussian, angle-weighted average of the sampled surface normals around them. Every other vertex keeps the normal stored in your GLB, so the fine detail is untouched. Meshes without huge triangles (the apple, the braided rim, the rings) are not touched at all.
- **Orientation.** The geometry is turned 90° about the vertical axis and centred, so the models load front on with the page's fixed camera. The silver material (base colour .8, metallic 1, roughness .2, double sided) is the one in your GLB, assigned to every part.
- **Sharp tray edges.** `sharp_underside` finds the big flat underside of the tea tray, follows the bevel that rises from it, and gives those faces 12 degree smoothing groups, so the long horizontal edges where the tray bevels are shaded sharp instead of blended.
- **Compression.** `gltfpack -cc -vp 16 -vn 12`: 16-bit positions (0.0014 mm steps), 12-bit normals, meshopt compression. The change in the rendered picture against the float32 file is below 0.4 grey levels on average. model-viewer ships the meshopt decoder but only switches it on when `meshoptDecoderLocation` is set; `app.js` sets it to an empty `data:` script.
- **Low poly.** gltfpack simplifies the whole file with one error budget, which wrecks the coarse rings of the fruit model (visible facets), so `lowpoly.py` simplifies each source part on its own with an absolute error budget in mm (rings: left alone) and merges the result. The apple and the braided rim are thin shells full of normal seams; they only reduce when gltfpack's permissive mode (`-sp`) is allowed to merge across the seams. Measured against the full models, the surfaces differ by at most 0.05 mm (99.9% of the surface within 0.014 mm), the rendered picture by 1 grey level on average.
- **Lighting.** `make_hdr.py` shrinks your HDRI to 1024×512, divides it by 32 (so half floats keep the softbox, which is 1.4 million times brighter than the floor; the page runs the viewer at exposure 24), rolls it 270° so the softbox sits where it does in your render relative to the models, and adds a very dim ground bounce (0.0005) that stands in for the light Cycles bounces up from the tray. Tone mapping is AgX, like your Blender view transform. These values were fitted against Cycles renders of the same models and against your reference render.
