# Supabase setup

1. Create a new Supabase project, then copy its **Project URL**, **anon key**, and **service-role key** from Project Settings → API.
2. In the project’s SQL Editor, paste and run [`supabase/migrations/20260827000000_honeychain_schema.sql`](../supabase/migrations/20260827000000_honeychain_schema.sql). Alternatively, install the Supabase CLI, run `supabase login`, `supabase link --project-ref <your-project-ref>`, then `supabase db push`.
3. Enable Email authentication in Authentication → Providers. New registrations automatically receive a `profiles` record through the migration trigger.
4. Keep `SUPABASE_SERVICE_ROLE_KEY` only on the server. Never expose it in the React web app.

Add these values to the backend environment:

```env
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

For the Vite client, only expose the URL and anon key, prefixed with `VITE_`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

The schema has Row Level Security enabled. The browser can read its own farmer/hive/batch data and public QR codes; privileged writes should go through the backend with the service-role key.
