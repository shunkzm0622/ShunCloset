# v1.0.0 RC1 acceptance checklist

## Verified through logic tests
- [x] Independent item IDs
- [x] Legacy status normalization
- [x] Color pairing and couple uniqueness
- [x] Planner validation, confirmation and future dates
- [x] Analytics and cost per wear
- [x] Main view HTML generation and pagination
- [x] JavaScript parsing

## Required before production
- [ ] Open hosted version on iPhone and desktop; compare with approved mockup.
- [ ] Capture real JPEG/HEIC-compatible browser photos, crop and save; verify quota errors.
- [ ] Download CLIP model and test matching accuracy/latency against real item photos; verify fallback.
- [ ] Test export/import and service-worker update on an existing installation.
- [ ] Deploy managed authenticated hosting and separate D1; run both SQL migrations.
- [ ] Grant the two email addresses privately; verify unauthorized account returns 403 and authorized accounts share one closet.
- [ ] Test conflict handling, stale tabs, offline edits, account switch and sync limits.
- [ ] Confirm photos remain private, no personal data committed to GitHub.
- [ ] Confirm current snapshot size meets intended use; R2/IndexedDB intentionally deferred.
- [ ] User acceptance of final UI, then mark v1.0.0 stable.

No laundry management. GitHub Pages is local-only; no claim of live authentication or synchronization.
