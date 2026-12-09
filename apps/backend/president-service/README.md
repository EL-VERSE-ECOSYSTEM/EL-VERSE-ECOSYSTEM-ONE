# President service foundation

This service provides the President Handle's restricted authentication/session API, overview counts, arm summaries, and event history/SSE endpoints. It is a foundation; the remaining controls in the President specification are not implemented here yet.

## Configuration

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `PRESIDENT_TOTP_ENCRYPTION_KEY` (base64 encoded 32-byte AES key). In production also set `PRESIDENT_ALLOWED_ORIGINS` to comma-separated exact origins and `ENVIRONMENT=production`. Never expose the service role or encryption key to the web app. `PORT` defaults to `10012`.

`president_accounts.totp_secret_ciphertext` stores `v1:` followed by base64 of `nonce || AES-256-GCM(secret)`. GCM additional authenticated data is the literal `president_accounts.totp_secret`. Provision accounts out of band and set `totp_verified` only after an enrollment flow has verified the code.

## Implemented routes

- `POST /v1/president/auth/login`, `POST /logout`, `POST /refresh`, `GET /me`
- `GET /v1/president/overview`, `/arms`
- `GET /v1/president/events/history`, `/events/stream` (SSE; one-second REST polling of the database buffer)

All other President controls require additional backend handlers and must not be exposed as functional UI actions until those handlers exist.
