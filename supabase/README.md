# Database

`migrations/` creates the tables, access rules and photo storage for the site. Column names match the Base44 entities.

| Entity in the code | Table |
| --- | --- |
| User | `profiles` (one per sign-in, created automatically) |
| RelocationProfile | `relocation_profiles`, with `admin_notes` in `relocation_profile_notes` |
| Property | `properties` |
| Recommendation | `recommendations` |
| Message | `messages` |
| Notification | `notifications` |
| Specialist | `specialists` |
| ContactMessage | `contact_messages` |
| Task | `tasks` |
| Appointment | `appointments` |
| Partner | `partners` |
| ClientActivity | `client_activities` |
| SavedReply | `saved_replies` |

The last five were added for the admin portal. Only admins can read or change them.

`listing_searches` logs what each rental listing search used, also for admins only. `reserve_listing_search` refuses a search that would pass a free allowance; the limits are in `listing_search_cap`.

`client_links` (admins only) holds one private page link per client. `shared_homes(token)` is the one thing a visitor without an account can call: it returns the published homes shared with that client, and nothing about the client.

## Differences from Base44

- Internal team notes are in their own admin-only table. In Base44, a client could read them through the API.
- Clients can read a published property only once it is shared with them (a recommendation in their name). Base44's rule compared against `published` while records say `Published`.
- Clients can change only the answer on a recommendation, the read flag on messages and notifications, and their own questionnaire. The stage and assigned specialist stay with the team.
- Clients cannot send a message as a specialist.
- Records are matched by email only once that email is confirmed, so keep "Confirm email" on in Supabase.
- Specialists and properties need a signed-in visitor. No public page reads them.

## Supabase settings the site relies on

- **Authentication, email:** "Confirm email" on, and codes 6 digits long.
- **Confirm signup email:** must show the code, `{{ .Token }}`. The sign-up page asks for it.
- **Reset password email:** must link to `{{ .SiteURL }}/reset-password?token={{ .TokenHash }}`.
- **URL configuration:** Site URL is the live address, and the redirect list includes that address followed by `/**`.
- **Custom SMTP (Resend):** needed before clients can register, because Supabase's built-in email is for testing only.
- **Google sign-in:** needs a Google OAuth client ID and secret.

The site uses only the project URL and the publishable key. Never put the secret or service role key in it.

## Making someone an admin

They register on the site first. Then, in the Supabase SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'person@example.com';
```

## Testing the rules

On an empty local Postgres (never on the Supabase project), run these in order with `psql -v ON_ERROR_STOP=1 -f`: `tests/scratch-setup.sql`, the migrations in order, `tests/access-rules.sql`, `tests/admin-portal-rules.sql`, `tests/listing-search-rules.sql`, `tests/client-link-rules.sql`. The four rules files should end with `ALL PASSED`.
