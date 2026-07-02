# Ask Adonai Admin Dashboard

Next.js admin UI for the Ask Adonai WhatsApp bot. Talks to the `adminApi` Cloud Function on GCP project **`askwhatsappbot-5182e`**.

## Quick start (local)

```bash
cp .env.local.example .env.local
```

1. Set `NEXT_PUBLIC_ADMIN_AUTH_BYPASS=true` in `.env.local` (dev only).
2. Ensure backend has `ADMIN_AUTH_BYPASS=true` in `whatsappBot/functions/.env.yaml`, then redeploy:
   ```bash
   cd ../whatsappBot && ./deploy.sh
   ```
3. Install and run:
   ```bash
   npm install
   npm run dev
   ```
4. Open [http://localhost:3000/login](http://localhost:3000/login) — any email/password works in bypass mode.

## Production auth

1. **Firebase web app** — [Firebase Console → askwhatsappbot-5182e → Project settings](https://console.firebase.google.com/project/askwhatsappbot-5182e/settings/general) → Add app → Web. Copy config into `.env.local`.
2. **Enable sign-in** — Authentication → Email/Password (+ Google if needed).
3. **Bootstrap superadmin** (once, while `staff` collection is empty) — either:
   - Open `/login` and use the **Create super admin** form (needs `ADMIN_BOOTSTRAP_SECRET` on `adminApi`), or
   - Call the API directly:
   ```bash
   curl -X POST "https://us-central1-askwhatsappbot-5182e.cloudfunctions.net/adminApi/admin/auth/bootstrap" \
     -H "Content-Type: application/json" \
     -d '{"bootstrapSecret":"YOUR_ADMIN_BOOTSTRAP_SECRET","email":"you@example.com","name":"Admin","password":"your-secure-password"}'
   ```
   Secret is in `whatsappBot/functions/.env.yaml` → `ADMIN_BOOTSTRAP_SECRET`.
4. Remove `NEXT_PUBLIC_ADMIN_AUTH_BYPASS` and `ADMIN_AUTH_BYPASS` from env files. Redeploy backend.
5. Sign in at `/login` with the bootstrapped account.

## API

| Item | Value |
|------|--------|
| Base URL | `https://us-central1-askwhatsappbot-5182e.cloudfunctions.net/adminApi` |
| Routes | `/admin/*` (see `whatsappBot/ADMIN_API_DOCS.md`) |
| Health | `GET /health` |

Client code: `src/lib/api/client.ts` — sends `Authorization: Bearer <Firebase ID token>` (or `test-token` in bypass mode).

## Wired features

- Dashboard stats, users, staff, prayers/themes, quests, delivery logs, media upload (R2)

## Stubbed

- Broadcasts (mock data only)
- Profile updates (local UI only)
