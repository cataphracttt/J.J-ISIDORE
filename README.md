# J.J-ISIDORE

Look book Website

**Live site:** https://cataphracttt.github.io/J.J-ISIDORE/

**Live site, v2 (new layout):** https://cataphracttt.github.io/J.J-ISIDORE/v2/

**Live site, v4 (new layout, artboard typography):** https://cataphracttt.github.io/J.J-ISIDORE/v4/

**Direct links to the three home pages** (each site has its own set):
- John: https://cataphracttt.github.io/J.J-ISIDORE/john.html, v2 https://cataphracttt.github.io/J.J-ISIDORE/v2/john.html, v4 https://cataphracttt.github.io/J.J-ISIDORE/v4/john.html
- Jane: https://cataphracttt.github.io/J.J-ISIDORE/jane.html, v2 https://cataphracttt.github.io/J.J-ISIDORE/v2/jane.html, v4 https://cataphracttt.github.io/J.J-ISIDORE/v4/jane.html
- John & Jane: https://cataphracttt.github.io/J.J-ISIDORE/johnandjane.html, v2 https://cataphracttt.github.io/J.J-ISIDORE/v2/johnandjane.html, v4 https://cataphracttt.github.io/J.J-ISIDORE/v4/johnandjane.html

## File layout
Each site (the root, `v2/` and `v4/`) is now split into separate files instead of one big `index.html`:
- `index.html`: the interlocking-rings intro. Clicking John, Jane or Isidore opens the matching page below.
- `john.html`, `jane.html`, `johnandjane.html`: the John, Jane and John & Jane menu pages (the old `#c-menu`, `#c-menu-jane`, `#c-menu-isi` views, one menu each). The old hash links still work: opening `index.html#c-menu-jane` forwards to `jane.html`.
- `style.css`: all styles (fonts and the portrait-page background are embedded in it).
- `app.js`: all page logic (routing, scenes, collection scroll, rings, Interlocked, v4 toggle).
- `frames.js`: the 3 MB of embedded intro animation frames, kept apart so it can be cached.
- `assets/`: models (`ring.glb` … `orchid-small.glb` for John's rings, `isidore-*.glb` for the Isidore pages), the two lighting HDRIs, photos and intro frames. `tools/isidore/` holds the scripts that build the Isidore models and lighting (see its README).
The shared pages (collection, rings, Interlocked, About, portrait) are written once in `style.css` / `app.js`; their markup is present in every html file so the menus and top bar work from any of them. `v4/` is no longer generated from `v2/`; edit its files directly.

Pages:
- `#c` main page (also the bare URL): interlocking-rings homepage, with `#c-menu`, `#c-menu-jane`, `#c-menu-isi` zoom views, `#c-collection`, `#c-ring-1` to `#c-ring-5` (add `-photos` for the photo view), `#c-isidore`, `#c-isidore-2`, `#c-isidore-lp`, `#c-isidore-2-lp` (Isidore models) and `#c-about`, `#c-interlocked` (Interlocked ring page, add `-photos` for the photo view; reached from the Custom dropdown)
- `#b` portrait page
- `#a` first page (cursor-overlap animation): kept in the file but no longer linked

## v2 (`/v2/`)
Reached from the third box of the top-left page switcher (the original site gets the same box). Inside v2 the first two boxes go back to the original main and portrait pages.
Clone of the main site with the new layout: Helvetica Neue LT Pro Light 14px at +10 tracking, header with nav on the left and "John & Jane  Isidore" on the right, and the Collection No. 1 page rebuilt from the artboard. It shares `../assets` with the main site.
- `#c-collection` (v2): the left and right photo columns scroll separately. While the right column is at the very top, scrolling moves both columns together until the first right photo is centred (before the next one peeks); from there the column under the cursor scrolls on its own, and the left column can scroll all the way back up even if the right column is not at the top. When the right column is scrolled back to the very top the two columns are joined again. Photos pass over the text, which stays black; there is no white bar. The old A/B/C grey boxes are gone (`#c-collection-b` and `#c-collection-c` still open this page). `assets/photos/p0003.webp` is the new tighter crop (same proportions, so it fits the same frames on all sites).
- Ring and Interlocked pages follow the new artboard (sizes without a heading, rings list on the left, photos anchored at x 439 under the header).

## Isidore collection (`#c-isidore`, `#c-isidore-2`, `#c-isidore-lp`, `#c-isidore-2-lp`, all three sites)
The "Collection No. 1" link on the John & Jane page (`johnandjane.html`) opens `#c-isidore`: the ring select page layout with your model in place of the ring, your description text, no sizes and no Photos/Ring option, no collection page. Models are shown enlarged (6 px per mm, about 520 px wide), load front on facing the viewer (they always reset to front on when you switch), can be dragged to rotate, and switching between them fades like the rings. The right-hand list has four entries:
- **Ring 1** `#c-isidore`: the tea set with the three rings, `assets/isidore-1.glb` (455,302 triangles, 2.09 MB)
- **Ring 2** `#c-isidore-2`: the fruit tray on two interlocked rings, `assets/isidore-2.glb` (654,262 triangles, 3.86 MB)
- **Ring 1 Low Poly** `#c-isidore-lp`: `assets/isidore-1-lp.glb` (269,917 triangles, 41% fewer, 1.33 MB)
- **Ring 2 Low Poly** `#c-isidore-2-lp`: `assets/isidore-2-lp.glb` (382,638 triangles, 42% fewer, 2.22 MB)

Direct links (the same four pages on each site):
- Root: https://cataphracttt.github.io/J.J-ISIDORE/johnandjane.html#c-isidore , [Ring 2](https://cataphracttt.github.io/J.J-ISIDORE/johnandjane.html#c-isidore-2) , [Ring 1 Low Poly](https://cataphracttt.github.io/J.J-ISIDORE/johnandjane.html#c-isidore-lp) , [Ring 2 Low Poly](https://cataphracttt.github.io/J.J-ISIDORE/johnandjane.html#c-isidore-2-lp)
- v2: https://cataphracttt.github.io/J.J-ISIDORE/v2/johnandjane.html#c-isidore , [Ring 2](https://cataphracttt.github.io/J.J-ISIDORE/v2/johnandjane.html#c-isidore-2) , [Ring 1 Low Poly](https://cataphracttt.github.io/J.J-ISIDORE/v2/johnandjane.html#c-isidore-lp) , [Ring 2 Low Poly](https://cataphracttt.github.io/J.J-ISIDORE/v2/johnandjane.html#c-isidore-2-lp)
- v4: https://cataphracttt.github.io/J.J-ISIDORE/v4/johnandjane.html#c-isidore , [Ring 2](https://cataphracttt.github.io/J.J-ISIDORE/v4/johnandjane.html#c-isidore-2) , [Ring 1 Low Poly](https://cataphracttt.github.io/J.J-ISIDORE/v4/johnandjane.html#c-isidore-lp) , [Ring 2 Low Poly](https://cataphracttt.github.io/J.J-ISIDORE/v4/johnandjane.html#c-isidore-2-lp)

How they are made (details and the scripts in `tools/isidore/`):
- The models are rebuilt from your two GLB files (`Teacup_render1.glb`, `Fruits_Render.glb`), no longer from the STLs. The shading artefacts on the tray top came from a few huge decimated triangles that carry the stored normals of the sliver triangles around them (each reflects a different wedge of the studio). Those vertices get their normal from a densely sampled copy of the surface; every other vertex keeps the normal stored in your GLB.
- Silver is the GLB's own material (base colour .8, metallic 1, roughness .2) on every part. Files are meshopt compressed (`gltfpack -cc`, 16-bit positions, 12-bit normals): the full models are 2 and 4 MB instead of 6 and 16 MB. `app.js` switches on the viewer's meshopt decoder (`meshoptDecoderLocation`, set to an empty `data:` script).
- Lighting is your Blender HDRI (`assets/studio-isidore.hdr`, rolled to match your render, plus a very dim ground bounce) with AgX tone mapping at exposure 24, set by `app.js` for the Isidore pages only (`LOOK` / `setLook`); John's rings keep `studio-neutral.hdr` with neutral tone mapping at exposure 32 and are pixel for pixel unchanged.
- Low Poly: each part of the model is simplified on its own with an error budget of 0.013 to 0.03 mm (the rings of the fruit model are left alone), so the surface moves by at most 0.05 mm; flat and over-tessellated areas lose the most. Both Low Poly files look the same as the full ones at the size they are shown (about 1 grey level of difference on average).

## Rings (both mains)
- Ring 1 `ring.glb`, ring 2 `brain.glb`, ring 3 `bone.glb`, ring 4 `orchid-big.glb`, ring 5 `orchid-small.glb`. The four new models are your files with the vertices shifted so the finger hole sits on the rotation pivot, plus one invisible degenerate triangle that keeps the bounding box centred (model-viewer pivots on it). Model units are treated as mm, same as ring 1.
- Switching rings fades the current ring out (0.4s), swaps the model, then fades the new one in (0.9s), so there is no snap between rings (original, v2 and v4).
- The ring previews are lit by `assets/studio-neutral.hdr`: a copy of the studio HDRI with its pink/warm colour cast removed (red and blue were 3–7% above green), so the silver reads neutral. The temporary 2048px/4K normal-map switch on ring 4 has been removed (the 2048px map is used).

## Interlocked silver and gold
Silver and gold use your Blender Metallic BSDF values (silver roughness .391, anisotropy 1, rotation .541; gold roughness .182, anisotropy .882, rotation 0). The tangent field is radial around the vertical axis, which is what Blender uses when nothing is plugged into Tangent (confirmed with a Cycles test). Roughness and anisotropy strength were mapped to glTF values and fitted against Cycles renders; the constants are at the top of the Interlocked block (`ILSIL`, `ILAN`, `ILRS`, `ILGR`, `ILGA`, `ILGOLD`) and `ilParams({...})` in the console retunes them live.

## v4 (`/v4/`)
Fourth black box of the page switcher (all three sites have four boxes). A copy of v2 with the v4 artboard design: header at x 15 / 241 / 478 and the title at x 1540, text block at y 435, ring list at x 15 from y 753. The collection page is the artboard page itself: the photos sit at the right (right edge x 1907, top y 159, scaled .763 so the a1 portrait is 508 wide, a1 first) and scroll plainly right to left (no fade), cut off at the left edge of "Custom" (the left edge of "Custom": x 279 in `v4`, x 257 in `v4 copy`, i.e. 15 px right of the paragraph, the same margin the text has to the left page edge; "Custom" and "About" sit there), every photo scaled to the height of the first (a1, 762 px) with its own aspect ratio, and a 13 px gap between neighbouring photos (the same 13 px the first photo has to the right edge of the window, so the second photo's edge sits exactly on the window edge and only appears once you scroll; the row then scrolls as one group); the paragraph breaks after "following" and "journey" in both fonts; the ring list underlines the rings of the photo on top. Ring and Interlocked photo views work the same way. The A/B/C collection boxes are removed in v4. A grey two-box toggle under the black switcher flips the whole site between `v4` (Mudac Book grotesk, 16px, +10 tracking, 19px lines) and `v4 copy` (Sabon LT with italic "John", 14.4px body and 16px header, +10 tracking, 17px lines); the choice is remembered. The page switchers sit at y 40 so they do not cover the header. Text ink positions match the artboards within about 1 px for `v4`.
