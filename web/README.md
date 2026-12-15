# Shun Closet hosted v0.4.0

Same auth architecture as Shun Home: managed ChatGPT authentication, trusted gateway headers, a private Cloudflare D1 database bound as DB. Never expose this backend directly to an untrusted origin accepting spoofable identity headers. The hosting gateway must strip and inject the identity headers; an ordinary Next.js or GitHub Pages deployment is NOT sufficient.

- Provision a separate ChatGPT-hosted app with authentication required and D1 binding DB. Do not reuse Shun Home's database.
- Apply drizzle/0000_closets.sql to that D1 database.
- Build from web with node prepare.cjs to copy the root UI. The hosted runtime must support cloudflare:workers and Next routes; standard local Node builds do not supply that binding.
- Hosted entry / requires authenticated account; /closet.html checks /api/account before rendering. Each account has separate local cache and server data. Enable sync in Settings; subsequent edits sync automatically when possible.
- Same ChatGPT account on both devices = same closet. Different accounts = different closets. Anh and Bé are ownership labels, no invitation needed.
- Export JSON from old GitHub Pages/Supabase app and import explicitly in the new account; no automatic migration or deletion. Keep backups.
- Snapshot limit 1.8 MB including images; large wardrobes will need separate private image storage. Revision conflicts preserve both copies until user decides. Server deployment, isolation and end-to-end sync are not verified yet.
