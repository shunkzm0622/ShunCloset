# Shun Closet — Oak & Liquid Glass

Approved mockup: [docs/mockup-oak-glass.jpg](docs/mockup-oak-glass.jpg), 18 December 2026. Preserve this visual direction on subsequent changes and use actual closet data, never the illustrative inventory in the mockup.

## Visual tokens
- Porcelain background: `#F7F4EE`
- Warm white surface: `#FFFDF9`
- Oak: `#C69A64`, walnut emphasis: `#73543A`
- Main text: `#2C2A26`, secondary text: `#6B6257`
- Primary control: warm oak gradient from `#986D45` to `#79522F` for readable white labels.
- Glass: warm translucent white surface, subtle specular border, backdrop blur with solid fallback; use on actionable controls and navigation, never over all content.
- Body: system sans, 15–16 px; bold, compact page titles; comfortable 44 px touch targets. Cards 15–18 px radius; pills only for controls and owner tags.

## Screens
- Default: **Tủ đồ**, with warm oak/porcelain closet photograph, sync button, owner segments, search and filters, horizontal category strip, 2-column mobile wardrobe photos and camera add button. Preserve the existing Đồ cũ route.
- Item detail: large contained photo, back and favorite, name and owner/code, key values, primary Phối đồ and Chỉnh sửa, remaining details and storage/delete actions in a disclosure.
- Studio: individual/couple selection, real item images in an outfit canvas, selected items and remove controls; save opens existing validated outfit form with selections checked but does not mark worn automatically. Manual, capture, AI and planner are available.
- Four glass tabs: Tủ đồ / Phối đồ / Lịch / Cài đặt. Home/stylist and statistics remain accessible through studio/settings. Mobile uses safe area and desktop adapts to four columns.

## Asset provenance
- Header wardrobe photograph: generated for this redesign, based on the user-specified warm white and blonde-oak interior material palette; resized WebP embedded in HTML. Prompt goal: photorealistic wide modern wardrobe, soft daylight, white lacquer doors and oak shelves, open niche at right, unobtrusive left area for title. No personal photographs.
- Mockup: generated illustration, approved by user 18/12/2026; no sample names, products or pricing are inserted in live data.

## Release boundary
RC8 updates interface files and manifest only on the deployed Cloudflare Worker; unchanged worker runtime modules and existing DB, media, backup, AI and Access bindings. No migrations. The static GitHub Pages build remains local-only.

## RC11 — Interactive wardrobe rail (approved 18 December 2026)
- [Approved rail mockup](docs/mockup-wardrobe-rail.jpg): the rail is a selectable presentation of existing wardrobe records, alongside the grid. Preserve filters, owners, sync, storage, and the existing four routes. The preference is stored locally, not in closet data. Empty wardrobes have an actionable empty state, not mock garments.
- Selected item fronts the viewer; neighboring garments rotate in perspective and slide. Horizontal pointer swipes, arrows, direct selection and arrow/Home/End keyboard navigation share one selection. Respect reduced-motion preferences. A shelf handles shoes, bags and accessories. Actual transparent PNG/WebP photos are used; JPEG photos remain intact and link to background removal.
- Material: original generated oak plate, resized to 900×600 WebP and inlined for the cabinet. Prompt: orthographic full-bleed natural pale honey blonde oak wardrobe back panel, subtle vertical grain, diffuse even daylight, no rods, clothing, furniture edges, objects or typography. The rail and hooks are dynamic CSS geometry; the wardrobe images are actual synced items, never the artwork in the mockup.
- Desktop rail view expands into a sidebar layout; mobile uses the existing floating glass navigation. No new external model, data migration or backend change.

## RC12 — Gesture-first rail
- Rail tracks horizontal touch, mouse or pen gestures continuously, with position/rotation interpolated and a bounded snap on release; long swipes can move through multiple garments. Native touch handlers support Safari/WebView; vertical page scrolling remains available. Horizontal trackpad scrolling and keyboard remain supported. Directional arrows are hidden on mobile/coarse pointers, retained as desktop fallback. No changes to wardrobe records or backend.


## RC13 — Outfit Lookbook

Preserve Oak & Glass app surfaces and gesture-first wardrobe. On the dressing board, a muted palette-adaptive canvas shows real garment cutouts in layered order next to item thumbnails, names and dominant-color swatches. On desktop, couple boards may appear side by side; on narrow screens they stack. The isolated neutral reference mannequin is an original generated UI illustration, embedded as WebP in CSS; not a photo of the user or a fit/size prediction. Render the mannequin only for a dress or top/bottom combination with eligible image formats. Never invent garments or hide items without images; color extraction and presentation are client-only. Respect image integrity and retain existing save and sync behavior.
