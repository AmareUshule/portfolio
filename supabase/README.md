# Supabase setup (Phase 5A)

This folder holds the database for the dynamic portfolio.

| File                       | Purpose                                                                  |
| -------------------------- | ------------------------------------------------------------------------ |
| `migrations/0001_init.sql` | Tables, validation rules, row-level security, privileges, storage bucket |
| `seed.sql`                 | Your current site content, so nothing changes visually after the switch  |
| `tests/db.test.mjs`        | 51 automated checks. Run with `npm run test:db`                          |

## Security model in one minute

- The browser only ever holds the **anon (publishable) key**. It can **read published content only**. It has no write privileges on any table, and none on storage.
- All writes (create, edit, delete, upload) go through Cloudflare Functions. A Function verifies your login and admin status, validates the input, then writes with the **service role (secret) key**, which exists only in Cloudflare's encrypted settings.
- Drafts, hidden rows, the admin list and the audit log are invisible to the public.

## Setup steps

1. **Create the project.** Sign in at [supabase.com](https://supabase.com), choose **New project**, name it `portfolio`, pick the nearest region, and set a strong database password. Save it in a password manager.
2. **Run the migration.** Open **SQL Editor**, create a new query, paste all of `migrations/0001_init.sql`, and click **Run**. It should finish with "Success".
3. **Run the seed.** In a new query, paste all of `seed.sql` and click **Run**.
4. **Create your admin user.** Open **Authentication → Users → Add user → Create new user**. Enter your email and a long unique password, and tick auto-confirm.
5. **Turn off public sign-ups.** In the Authentication settings, disable "Allow new users to sign up". Only the user you just created can log in.
6. **Register yourself as admin.** In the SQL Editor, run this with your real login email:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'YOUR-LOGIN-EMAIL';
   ```

   It should report 1 row inserted. If it reports 0, the email does not match.

7. **Check the result.** Run these queries and confirm the numbers:

   ```sql
   select count(*) from public.projects;          -- 6
   select count(*) from public.skills;            -- 39
   select count(*) from public.skill_categories;  -- 9
   select id, public from storage.buckets;        -- media | true
   ```

8. **Copy your keys.** Open **Project Settings → API** (or **API Keys**):
   - **Project URL** and the **anon / publishable key** are safe to put in `.env.local` (copy `.env.example`) as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   - The **service role / secret key** goes **only** into Cloudflare Pages encrypted environment variables later (Phase 5D). Never paste it into code, a `VITE_` variable, a commit, or a chat.

## Notes

- **Free-plan pausing:** a free project pauses after about a week without database activity. The scheduled rebuild planned for Phase 5F keeps it active, and the public site is prerendered, so a paused database never takes the site down.
- **Two-factor** is enrolled in the admin dashboard in Phase 5D.
- **Changing the schema later:** add a new numbered file such as `0002_*.sql` instead of editing `0001`, update the tests, and run `npm run test:db`.
