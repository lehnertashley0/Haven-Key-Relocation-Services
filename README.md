# Haven & Key Relocation

The Haven & Key website: public pages, client dashboard and admin portal. Built with TanStack Start (React), Tailwind and shadcn/ui.

## Run it

```bash
npm install
npm run dev
```

Development runs in demo mode: fictional sample records, kept only in your own browser. Log in with any password as:

- `admin@example.com` for the admin portal
- `whitfield.sample@example.com` or `alvarez.sample@example.com` for a client dashboard

## Deploy

Vercel builds it with `npm run build`; no settings are needed. Until a database is connected, the public pages work and every form reports an error, so no visitor is told that a lost message was sent. Setting `VITE_DEMO_MODE=true` turns demo mode on for a preview. Never set it on the real site.

## Where things are

- `src/routes/` holds one file per page.
- `src/api/client.js` is the only place that reaches data, sign-in and file storage. The Supabase version plugs in there.
- `src/api/access-rules.js` lists who may read and change each kind of record. The database policies must match it.
- `src/lib/server-fns.js` reads listing link previews. It stays off on a deployed site until the server can check that the caller is an administrator.
