# J.J-ISIDORE

Look book Website

**Live site:** https://cataphracttt.github.io/J.J-ISIDORE/

**Live site, v2 (new layout):** https://cataphracttt.github.io/J.J-ISIDORE/v2/

Pages:
- `#c` main page (also the bare URL): interlocking-rings homepage, with `#c-menu`, `#c-menu-jane`, `#c-menu-isi` zoom views, `#c-collection`, `#c-ring-1` to `#c-ring-5` (add `-photos` for the photo view) and `#c-about`, `#c-interlocked` (Interlocked ring page, add `-photos` for the photo view; reached from the Custom dropdown)
- `#b` portrait page
- `#a` first page (cursor-overlap animation): kept in the file but no longer linked

## v2 (`/v2/`)
Reached from the third box of the top-left page switcher (the original site gets the same third box). Inside v2 the first two boxes go back to the original main and portrait pages.
Clone of the main site with the new layout: Helvetica Neue LT Pro Light 14px at +10 tracking, header with nav on the left and "John & Jane  Isidore" on the right, and the Collection No. 1 page rebuilt from the artboard. It shares `../assets` with the main site.
- `#c-collection` regular scroll (everything scrolls as one page); `#c-collection-b` left and right photo columns scroll separately; `#c-collection-c` both columns move together until the first right photo is centred (before the next one peeks), then the column under the cursor scrolls on its own. C has no white header bar and the fixed text inverts over photos. The three-box grey switcher under the page switcher toggles A / B / C.
- Ring and Interlocked pages follow the new artboard (sizes without a heading, rings list on the left, photos anchored at x 439 under the header).

## Rings (both mains)
- Ring 1 `ring.glb`, ring 2 `brain.glb`, ring 3 `bone.glb`, ring 4 `orchid-big.glb`, ring 5 `orchid-small.glb`. The four new models are your files with the vertices shifted so the finger hole sits on the rotation pivot, plus one invisible degenerate triangle that keeps the bounding box centred (model-viewer pivots on it). Model units are treated as mm, same as ring 1.
- Ring 4 has a temporary `2048px` / `4K` normal-map switch (`orchid-big-4k.webp` is a lossless WebP of your 4000px PNG, pixel-identical).

## Interlocked silver and gold
Silver and gold use your Blender Metallic BSDF values (silver roughness .391, anisotropy 1, rotation .541; gold roughness .182, anisotropy .882, rotation 0). The tangent field is radial around the vertical axis, which is what Blender uses when nothing is plugged into Tangent (confirmed with a Cycles test). Roughness and anisotropy strength were mapped to glTF values and fitted against Cycles renders; the constants are at the top of the Interlocked block (`ILSIL`, `ILAN`, `ILRS`, `ILGR`, `ILGA`, `ILGOLD`) and `ilParams({...})` in the console retunes them live.
