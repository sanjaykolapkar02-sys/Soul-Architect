# Testing: Emergent-managed Clerk (Soul Architect, web)

On preview the app uses Clerk's development instance. Clerk's bot protection blocks sign-up and password sign-in from automated/headless browsers — expected, not a bug. Never rewrite auth or drop Clerk because of it.

Backend signed-in calls: `/root/.venv/bin/python /app/backend/tests/clerk_token.py <email+clerk_test@example.com>` prints a session JWT (never print or open the secret key). Always send a `User-Agent` header to api.clerk.com.

UI (signed-in screens): create a one-time sign-in ticket for a user (`POST https://api.clerk.com/v1/sign_in_tokens {user_id, expires_in_seconds}`), open `<preview_url>/sign-in`, wait for `window.Clerk?.loaded`, then in page JS:
```
const si = await window.Clerk.client.signIn.create({strategy: "ticket", ticket});
await window.Clerk.setActive({session: si.createdSessionId});
```
Do not pass `?__clerk_ticket=` in the URL.

`+clerk_test` emails always get verification code `424242`.

Verify: protected API 401 without token, 200 with; data isolated per user (user B can't see user A's data); signed-in UI renders; sign-out returns to /sign-in. Dark app: "Continue with Google", "Manage account" and "Sign out" must be readable.
