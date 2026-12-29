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

## Differences from Base44

- Internal team notes are in their own admin-only table. In Base44, a client could read them through the API.
- Clients can read published properties. Base44's rule compared against `published` while records say `Published`.
- Clients can change only the answer on a recommendation, the read flag on messages and notifications, and their own questionnaire. The stage and assigned specialist stay with the team.
- Clients cannot send a message as a specialist.
- Records are matched by email only once that email is confirmed, so keep "Confirm email" on in Supabase.
- Specialists and properties need a signed-in visitor. No public page reads them.

## Notes for the site's code

- Send `null`, not `""`, for an empty date, number or `specialist_id`.
- Insert contact messages without `.select()`: a signed-out visitor cannot read them back.
- Property photos go in the public `property-photos` bucket (images up to 10 MB).
- The browser uses only the project URL and the publishable key. Never put the secret or service role key in the site.

## Making someone an admin

They register on the site first. Then, in the Supabase SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'person@example.com';
```

## Testing the rules

On an empty local Postgres (never on the Supabase project), run these in order with `psql -v ON_ERROR_STOP=1 -f`: `tests/scratch-setup.sql`, the migration, `tests/access-rules.sql`. The last line should be `ALL PASSED`.
