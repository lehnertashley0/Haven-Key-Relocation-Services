# Haven & Key Relocation

The Haven & Key website: public pages, client dashboard and admin portal. Built with TanStack Start (React), Tailwind and shadcn/ui.

## Run it

```bash
npm install
npm run dev
```

Without Supabase settings, development runs in demo mode: fictional sample records, kept only in your own browser. Log in with any password as:

- `admin@example.com` for the admin portal
- `whitfield.sample@example.com` or `alvarez.sample@example.com` for a client dashboard

## Deploy

Vercel builds it with `npm run build`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` there to connect the database, then redeploy. Until then, the public pages work and every form reports an error, so no visitor is told that a lost message was sent. Setting `VITE_DEMO_MODE=true` turns demo mode on for a preview. Never set it on the real site.

## Where things are

- `src/routes/` holds one file per page.
- `src/api/client.js` is the only place that reaches data, sign-in and file storage. It picks Supabase (`supabase-backend.js`), demo mode or neither.
- `supabase/` holds the database tables and access rules, with its own README.
- `src/api/access-rules.js` lists who may read and change each kind of record. The database policies must match it.
- `src/lib/legal.js` holds the business facts the legal pages need. Fill in all of them before those pages go live.
- `src/lib/cookieChoice.js` holds the visitor's cookie choice. Load anything optional only after `statisticsAllowed()`.
- `src/lib/server-fns.js` reads listing link previews. The server checks that the caller is an administrator first.
