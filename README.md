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
- `style.css`: all styles (the fonts and the home page backgrounds are embedded in it).
- `app.js`: all page logic (routing, scenes, collection scroll, rings, Interlocked, v4 toggle).
- `frames.js`: the 3 MB of embedded intro animation frames, kept apart so it can be cached.
- Version stamps: the three shared files are linked as `style.css?v=…`, `frames.js?v=…` and `app.js?v=…` in all 12 html pages. The code is a short hash of the file's content, so a changed file has a new address and a browser never mixes a new page with an old script (GitHub Pages lets browsers reuse a file for 10 minutes, so right after a push a visitor could otherwise get the two out of step). After changing `style.css`, `frames.js` or `app.js` run `python3 tools/stamp.py`; before committing, `python3 tools/stamp.py --check` says whether any stamp is out of date. The models, lighting and photos are not stamped.
- `assets/`: models (`ring.glb` … `orchid-small.glb` for John's rings, `isidore-*.glb` for the Isidore pages), the two lighting HDRIs, photos and intro frames. `tools/isidore/` holds the scripts that build the Isidore models and lighting (see its README).
The shared pages (collection, rings, Interlocked, About) are written once in `style.css` / `app.js`; their markup is present in every html file so the menus and top bar work from any of them. `v4/` is no longer generated from `v2/`; edit its files directly.

Pages:
- `#c` main page (also the bare URL): interlocking-rings homepage, with `#c-menu`, `#c-menu-jane`, `#c-menu-isi` zoom views, `#c-collection`, `#c-ring-1` to `#c-ring-5` (add `-photos` for the photo view), `#c-isidore`, `#c-isidore-2` (Isidore models) and `#c-about`, `#c-interlocked` (Interlocked ring page, add `-photos` for the photo view; reached from the Custom dropdown)
- Zoom views (`#c-menu`, `#c-menu-jane`, `#c-menu-isi`): a click on the ring itself or on the space outside it zooms back out to the main page; only the space inside the ring, where the menu links are, does not. The inside is found from the animation frame itself (the white area connected to the menu), so it follows the artwork.
- `#a` first page (cursor-overlap animation): kept in the file but no longer linked

## v2 (`/v2/`)
Reached from the second box of the top-left page switcher (the original site gets the same box). Inside v2 the first box goes back to the original main page and the third to v4. The portrait page (`#b`, the old second box) has been removed from all three sites: its box, page, styles and script are gone, and `#b` now opens the main page.
Clone of the main site with the new layout: Helvetica Neue LT Pro Light 16px at +10 tracking (it was 14px; all text is 2 points bigger, the leading grew in proportion: 27.4 base, 19.4 in the description blocks, 20.6 for the size list, whose rows are 20.6 apart now, the Custom and About links of the header moved right so the gaps between the links stay as they were, and the Photos / Ring toggle moved from y 620 to 638 so the longer Interlocked description clears it), header with nav on the left and "John & Jane  Isidore" on the right, and the Collection No. 1 page rebuilt from the artboard. It shares `../assets` with the main site.
- `#c-collection` (v2): the left and right photo columns scroll separately. While the right column is at the very top, scrolling moves both columns together until the first right photo is centred (before the next one peeks); from there the column under the cursor scrolls on its own, and the left column can scroll all the way back up even if the right column is not at the top. When the right column is scrolled back to the very top the two columns are joined again. Photos pass over the text, which stays black; there is no white bar. The old A/B/C grey boxes are gone (`#c-collection-b` and `#c-collection-c` still open this page). `assets/photos/p0003.webp` is the new tighter crop (same proportions, so it fits the same frames on all sites).
- Ring and Interlocked pages follow the new artboard (sizes without a heading, rings list on the left, photos anchored at x 439 under the header).

## Isidore collection (`#c-isidore`, `#c-isidore-2`, all three sites)
The "Collection No. 1" link on the John & Jane page (`johnandjane.html`) opens `#c-isidore`: the ring select page layout with your model in place of the ring, your description text, no sizes, no Photos/Ring option and no Custom link, no collection page. Models are shown enlarged (6 px per mm, about 520 px wide), load front on facing the viewer (they reset to front on when you switch), can be dragged to rotate, and switching between them fades like the rings. The right-hand list has two entries:
- **Ring 1** `#c-isidore`: the tea set with the three rings, `assets/isidore-1.glb` (364,157 triangles, 2.08 MB)
- **Ring 2** `#c-isidore-2`: the fruit tray on two interlocked rings, `assets/isidore-2.glb` (428,938 triangles, 2.92 MB)

Only the low poly versions are kept: simplified to 269,909 and 382,638 triangles (41% / 42% fewer than your 455,429 and 655,358, indistinguishable at the size shown); the ambient occlusion (below) then splits the long edges, which brings them to the counts above.

Direct links (the same two pages on each site):
- Root: https://cataphracttt.github.io/J.J-ISIDORE/johnandjane.html#c-isidore , [Ring 2](https://cataphracttt.github.io/J.J-ISIDORE/johnandjane.html#c-isidore-2)
- v2: https://cataphracttt.github.io/J.J-ISIDORE/v2/johnandjane.html#c-isidore , [Ring 2](https://cataphracttt.github.io/J.J-ISIDORE/v2/johnandjane.html#c-isidore-2)
- v4: https://cataphracttt.github.io/J.J-ISIDORE/v4/johnandjane.html#c-isidore , [Ring 2](https://cataphracttt.github.io/J.J-ISIDORE/v4/johnandjane.html#c-isidore-2)

Loading: the 3D viewer, its lighting and every model load only when a ring or Isidore page is opened (the Collection page also starts John's ring 1 quietly, see below); nothing 3D is requested while you are on the home page or the menus (retries, cancelling and the click handling are described under Rings, "How the ring models load").

How they are made (details and the scripts in `tools/isidore/`):
- The models are rebuilt from your two GLB files (`Teacup_render1.glb`, `Fruits_Render.glb`). The shading artefacts on the tray top came from a few huge decimated triangles that carry the stored normals of the sliver triangles around them (each reflects a different wedge of the studio). Those vertices get their normal from a densely sampled copy of the surface; every other vertex keeps the normal stored in your GLB. The beveled underside of the tea tray is shaded hard (12 degree smoothing groups), so its long horizontal edges stay sharp.
- Silver is the GLB's own material (base colour .8, metallic 1, roughness .2) on every part. Files are meshopt compressed (`gltfpack -cc`, 16-bit positions, 12-bit normals). `app.js` switches on the viewer's meshopt decoder (`meshoptDecoderLocation`, set to an empty `data:` script).
- Lighting is your Blender HDRI (`assets/studio-isidore.hdr`, rolled to match your render, plus a very dim ground bounce) with AgX tone mapping at exposure 24, set by `app.js` for the Isidore pages only (`LOOK` / `setLook`); John's rings keep `studio-neutral.hdr` with neutral tone mapping at exposure 32.
- Low poly: each part of the model is simplified on its own with an error budget of 0.013 to 0.03 mm (the rings of the fruit model are left alone), so the surface moves by at most 0.05 mm.
- Ambient occlusion: baked per vertex with Blender Cycles and stored as vertex colours (the models have no UV layout or textures), at 8 mm and strength .6, the settings that reproduce the AO map on John's ring 1 (a bake of that ring correlates .91 with your map). It darkens the reflections where surfaces nearly touch: under the saucer and the pots, in the handles, between the braids of the tray rim, where the rings meet the tray. The picture changes by 4 (ring 1) and 5 (ring 2) grey levels on average over the model; the strength is a single number if you want it stronger or weaker (`tools/isidore/README.md`, which also has the measurements and the scripts).

## Rings (both mains)
- Ring 1 `ring.glb`, ring 2 `brain.glb`, ring 3 `bone.glb`, ring 4 `orchid-big.glb`, ring 5 `orchid-small.glb`. The four new models are your files with the vertices shifted so the finger hole sits on the rotation pivot, plus one invisible degenerate triangle that keeps the bounding box centred (model-viewer pivots on it). Model units are treated as mm, same as ring 1.
- Switching rings fades the current ring out (0.4s), swaps the model, then fades the new one in (0.9s), so there is no snap between rings (original, v2 and v4).
- Direct links to the ring pages: https://cataphracttt.github.io/J.J-ISIDORE/john.html#c-ring-1 (`#c-ring-2` to `#c-ring-5` for the others), v2 https://cataphracttt.github.io/J.J-ISIDORE/v2/john.html#c-ring-1, v4 https://cataphracttt.github.io/J.J-ISIDORE/v4/john.html#c-ring-1

### How the ring models load (all three sites, same code in each `app.js`)
Nothing 3D is requested on the home page or the menus. When the Collection page (`#c-collection`) has been open for 0.8 s, the page quietly fetches the viewer script (0.3 MB gzipped), the lighting (`studio-neutral.hdr`, 1.8 MB) and ring 1 (4.9 MB); it skips this if another download is already running, so it never disturbs a ring the visitor has asked for. Ring 1 then appears about half a second after it is clicked (about 3.7 s at 25 Mbps without the preload). On a direct link to a ring page, and on the Isidore pages, the viewer, lighting and that page's model load when the page opens; every other ring is downloaded when it is first clicked. File sizes and the time they need at 25 Mbps: ring 1 `ring.glb` 4.9 MB (about 2 s), ring 2 `brain.glb` 9.8 MB (3 s), ring 3 `bone.glb` 19.1 MB (6 s), ring 4 `orchid-big.glb` 37.7 MB (12 s), ring 5 `orchid-small.glb` 29.4 MB (10 s); Isidore ring 1 1.3 MB, ring 2 2.2 MB.
- The page downloads each model itself and hands the viewer the finished file. A download that fails, or goes silent for 20 seconds, is tried again (three more tries). Before this, one dropped connection left that ring blank until the page was reloaded, because the viewer remembered the failure.
- A download is stopped when the visitor clicks a ring that needs a new download, so a ring they have moved on from no longer shares the bandwidth with the one they want. Rings that finished downloading are kept, and rings the viewer has already built come back instantly.
- Only the last ring clicked is shown, however fast the clicks come. Going back to the ring that is still in the viewer (even half way through its fade-out) just fades it back in. Before this, clicking ring 2 and then ring 1 again within half a second left ring 1 invisible until another ring was picked.
- The viewer sometimes reports a load for a ring that has already been replaced; those are ignored, so a ring never fades in empty and then pops in.
- If the viewer script or the lighting file fails to download, they are requested again.
- The five ring files are unchanged (101 MB in total). A smaller set was built and tested but not applied: the textures re-saved losslessly (decoded pixels identical) and the geometry meshopt compressed (`gltfpack -cc -vp 16 -vn 12 -vt 16`, plus the one-triangle anchor put back that keeps the bounding box centred) comes to 24.5 MB, and ring 4 would appear in 5.7 s instead of 17.7 s at 25 Mbps (ring 3: 2.0 s instead of 9.7 s). Renders matched the originals within a few dozen edge pixels at 4x zoom.
- The ring previews are lit by `assets/studio-neutral.hdr`: a copy of the studio HDRI with its pink/warm colour cast removed (red and blue were 3–7% above green), so the silver reads neutral. The temporary 2048px/4K normal-map switch on ring 4 has been removed (the 2048px map is used).

## Interlocked silver and gold
Silver and gold use your Blender Metallic BSDF values (silver roughness .391, anisotropy 1, rotation .541; gold roughness .182, anisotropy .882, rotation 0). The tangent field is radial around the vertical axis, which is what Blender uses when nothing is plugged into Tangent (confirmed with a Cycles test). Roughness and anisotropy strength were mapped to glTF values and fitted against Cycles renders; the constants are at the top of the Interlocked block (`ILSIL`, `ILAN`, `ILRS`, `ILGR`, `ILGA`, `ILGOLD`) and `ilParams({...})` in the console retunes them live.

## v4 (`/v4/`)
Third box of the page switcher (all three sites have three boxes). A copy of v2 with the v4 artboard design: header at x 15 / 241 / 478 and the title at x 1540, text block at y 435, ring list at x 15 from y 753. The collection page is the artboard page itself: the photos sit at the right (right edge x 1907, top y 159, scaled .763 so the a1 portrait is 508 wide, a1 first) and scroll plainly right to left (no fade), cut off at the left edge of "Custom" (the left edge of "Custom": x 279 in `v4`, x 257 in `v4 copy`, i.e. 15 px right of the paragraph, the same margin the text has to the left page edge; "Custom" and "About" sit there), every photo scaled to the height of the first (a1, 762 px) with its own aspect ratio, and a 13 px gap between neighbouring photos (the same 13 px the first photo has to the right edge of the window, so the second photo's edge sits exactly on the window edge and only appears once you scroll; the row then scrolls as one group); the paragraph breaks after "following" and "journey" in both fonts; the ring list underlines the rings of the photo on top. Ring and Interlocked photo views work the same way. The A/B/C collection boxes are removed in v4. A grey two-box toggle under the black switcher flips the whole site between `v4` (Mudac Book grotesk, 16px, +10 tracking, 19px lines) and `v4 copy` (Sabon LT with italic "John", 14.4px body and 16px header, +10 tracking, 17px lines); the choice is remembered. The page switchers sit at y 40 so they do not cover the header. Text ink positions match the artboards within about 1 px for `v4`.
