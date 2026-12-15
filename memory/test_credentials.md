# Test credentials — Soul Architect

Sign-in is Emergent-managed Clerk (Google + email one-time code). No passwords are seeded.

- Test users use `+clerk_test` emails; the email code is always `424242` (no real email sent).
- Existing smoke user: `smoke+clerk_test@example.com` (has 1 diary entry, today's SNR log, active habit "Run 10km").
- Helper: `/root/.venv/bin/python /app/backend/tests/clerk_token.py <email>` prints a 1h session JWT for that user (creates the user if missing).
- UI sign-in in automation: create a sign-in ticket (POST https://api.clerk.com/v1/sign_in_tokens) and use `window.Clerk.client.signIn.create({strategy:"ticket", ticket})` + `window.Clerk.setActive(...)` on /sign-in.
- Onboarding: `tour1+clerk_test@example.com` (tour completed), `tour2+clerk_test@example.com` (tour skipped). Any NEW +clerk_test user sees the "Is this your first time here?" prompt after sign-in. Status stored in Mongo `users.onboardingStatus` (completed | skipped | declined); unset it to see the prompt again.
