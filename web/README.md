# Shun Closet hosted v1.0.0 RC1

Same auth architecture as Shun Home: managed ChatGPT authentication, trusted gateway headers, a private Cloudflare D1 database bound as DB. Never expose this backend directly to an untrusted origin accepting spoofable identity headers. The hosting gateway must strip and inject the identity headers; an ordinary Next.js or GitHub Pages deployment is NOT sufficient.

- Provision a separate ChatGPT-hosted app with authentication required and D1 binding DB. Do not reuse Shun Home's database.
- Apply drizzle/0000_closets.sql to that D1 database.
- Build from web with node prepare.cjs to copy the root UI. The hosted runtime must support cloudflare:workers and Next routes; standard local Node builds do not supply that binding.
- Hosted entry / requires authenticated account; /closet.html checks /api/account before rendering. Each account has a separate local cache; the authorized shared closet has one server snapshot. Enable sync in Settings; subsequent edits sync automatically when possible.
- Apply drizzle/0001_members.sql. In the private D1 database only, insert two normalized email addresses with the same closet_id and distinct roles Anh and Be. Example parameterized SQL: INSERT INTO closet_members(email,closet_id,role) VALUES (?,?,?); repeat for the second authorized account using the same closet_id. Do not commit real email addresses. No membership self-registration or invitation is exposed. Unlisted authenticated users receive 403. Both authorized users can edit the common closet; local caches stay separated by account and closet. Existing per-user snapshot rows require explicit backup/import or administrator migration. The authenticated identity must come from a trusted gateway.
- Export JSON from old GitHub Pages/Supabase app and import explicitly in the new account; no automatic migration or deletion. Keep backups.
- Snapshot limit 1.8 MB including images; large wardrobes will need separate private image storage. Revision conflicts preserve both copies until user decides. Server deployment, isolation and end-to-end sync are not verified yet.

## Sync parity with Shun Home
- LocalStorage remains the local source for edits; D1 holds the revisioned server snapshot. No Supabase, R2 or IndexedDB migration in this release.
- Enable once per device; sync on save, connection restored, returning to the app and every 20 seconds when visible. Manual sync and disable remain available.
- On conflicts, compare both snapshots, export either, choose cloud or explicitly replace cloud with local after checking revision and saving a recoverable reserve. No automatic merge. If reserve storage fails, replacement is blocked.
- Difference from Shun Home: two separately authorized emails map to one closet ID, with independent device caches. Photos are included in snapshots and subject to the current 1.8 MB cap.
- Seven mocked sync checks passed; deployment on managed hosting and real two-account testing remain pending.
