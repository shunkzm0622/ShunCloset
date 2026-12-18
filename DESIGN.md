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
