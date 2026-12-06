# EL VERSE onboarding site

The onboarding site includes the public community guide, Supabase email authentication, password
recovery, a session-protected dashboard, and an authenticated AI pathway guide.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase
   project.
3. Set `OPENAI_API_KEY` on the server to enable AI recommendations. `ONBOARDING_GUIDE_MODEL` is
   optional and defaults to `gpt-4o-mini`.
4. Add `/auth/callback` and `/reset-password` to the Supabase project's allowed redirect URLs.
5. Start the app with `pnpm --filter @elverse/onboarding-site dev`.

The AI route requires a valid Supabase session, limits request size and input length, applies a
per-user in-process request limit, and does not expose tools or account actions to the model. Use a
shared rate-limit store when deploying multiple application instances.
