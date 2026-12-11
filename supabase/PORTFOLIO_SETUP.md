# Supabase and deployment setup

The app uses Supabase Auth and the public publishable key. It does not use a service-role key in server or browser code.

## Supabase

1. In the existing Supabase project, run `migrations/20261211000000_portfolio_content.sql` if it has not already been applied.
2. Create the admin account in Supabase Auth and disable public sign-ups after the account exists.
3. Copy the account UUID and add it to `public.portfolio_admins` in the SQL editor:

   ```sql
   insert into public.portfolio_admins (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

4. The public portfolio reads the `portfolio_content` row. The admin dashboard is available at `/admin/login`; authentication and row-level security restrict writes to listed admin accounts.

## Vercel environment variables

Set these for Production (and Preview if you want preview deployments to access Supabase):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Use the matching values from the existing Supabase project. `.env.example` lists the required names; `.env.local` is for local development and must never be committed. No service-role or secret key is required.

The portfolio has five public planets: Origin, Nexus, Command, Innovation, and Certifications. Research content remains stored in Supabase for future use.
