# Shun Closet — Cloud setup v0.3.0

## One-time setup
1. Create a Supabase project at https://supabase.com/dashboard. Use a project dedicated to Shun Closet.
2. SQL Editor → New query → paste the entire contents of [schema.sql](../supabase/schema.sql) → Run. The SQL creates private tables and restricted RPC functions; it does not enable public read/write.
3. Authentication → enable Email. Recommended for this two-person private app: create two email/password users in Authentication → Users → Add user, confirm them as the project administrator after verifying the intended email addresses, and disable public signups if not needed. Use the password login option in the app; no SMTP is needed for these pre-created accounts. For optional OTP login: In the Magic Link and Confirm signup email templates, use {{ .Token }} for the OTP. Keep email verification enabled. Default SMTP sends only to organization team members and is rate limited; for the second user, configure custom SMTP or another supported email sending service. See https://supabase.com/docs/guides/auth/auth-smtp.
4. Copy Project URL and publishable key (or legacy anon key). NEVER use a service_role key, secret key, database password or access token in the browser or repository.
5. Open Shun Closet → Cài đặt → Đồng bộ Anh & Bé. Enter same project URL/public key on both devices.

## Pair two accounts
- Anh: log in with email/password or OTP → Tạo tủ đồ chung → Tạo mã mời Bé.
- Bé: log in with separate email/password or OTP → enter invite → Tham gia → Đồng bộ ngay.
- Invite expires in 24 hours, is single-use, and the closet has exactly two membership slots. Both members can edit the common closet; owner labels organize items, not per-item access restrictions.

## Sync
- Save locally as before; press Đồng bộ ngay to send or receive data.
- If both devices edited the same base revision, the second write is rejected. No automatic merge or forced overwrite. Export both JSON backups, then explicitly reconcile changes; independently issued offline item codes may collide.
- Local data stays after logout. Use personal devices; do not leave an unlocked shared browser.
- Photos are included in the private JSON snapshot; not in the GitHub repo. No end-to-end encryption; the Supabase project administrator can access database contents.
- Server payload limit 12 MB; browser localStorage can run out earlier. Large wardrobes need IndexedDB plus private object storage in a later version.
- This release is an integration scaffold. No real Supabase project has been provisioned, SQL not executed on a live server, and no end-to-end device verification performed.

## Security acceptance checklist (run before real photos)
- Unauthenticated calls and a third account cannot read/write either closet.
- Wrong/expired/reused invite rejected; valid invite joins only once.
- Two parallel writes using the same revision: only one succeeds.
- Logout, expired session, poor connectivity, full local storage and backup restore do not silently destroy data.
- Confirm both devices see images and owner IDs after syncing.
