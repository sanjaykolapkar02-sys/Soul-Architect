# Soul Architect — PRD

## Original problem
Build Soul Architect from repo docs (README, 01 Product Overview, 02 Design System, 03 Technical Architecture, 05 Development Manual, "extra info" = authoritative decision log). Personal reflection & self-discipline app: Diary, SNR (signal-to-noise), Habit Tracker (110 days).

## User choices
- Built-in sign-in + database instead of Firebase: Emergent-managed Clerk (Google + email code; no phone OTP), FastAPI + MongoDB.
- Visual: user's dark dashboard screenshot + colour tokens from "extra info". Font Manrope.
- Tolerance-range day = same green as full day (status done, metRange true).
- 7 fixed default diary questions (frontend/src/constants/index.js).

## Architecture
- Frontend: Vite + React (JS) + Tailwind v3 + react-router + lucide + canvas-confetti + @clerk/react. Port 3000, env REACT_APP_BACKEND_URL via envPrefix. Build -> frontend/build.
- Backend: FastAPI /api, Mongo collections users, diary_entries, custom_questions, snr_logs (unique user+date), habits (unique partial index: one active per user), habit_logs (unique habit+date). All rules enforced server-side.
- Data access: frontend/src/lib/data.js (single layer); useResource cache (no skeleton on revisit); useDraft (sessionStorage drafts).

## Implemented (2026-12-15)
- Login page (Clerk), protected shell, top tabs, profile dropdown / mobile full-screen menu.
- Diary: free write, question-based + custom questions, timeline archive grouped by date with Question-based tag, edit page with Save/Cancel, drafts survive tab/mode switches.
- SNR: ≤15 tasks, confirm+freeze list, mark signal, confirm+freeze signal, ratio bar, strikethrough, confetti, 30-day timeline archive.
- Habit: setup (name, tolerance, makeup actions), 110-day calendar, daily log modal, makeup for yesterday's miss, streak, history of completed commitments.
- Profile view with stats, manage account, sign out.
- Fixes after review: guided-entry answers preserved on edit, drafts persisted, edit page loads fresh data, CORS without credentials.

## Backlog / open
- P1: Day-110 auto-completion blocks making up/correcting the final day.
- P1: Signed-out session JWTs stay valid until expiry (short-lived Clerk tokens).
- P2: delete diary entry / custom question (not in spec), concurrent-edit conflict detection, extra indexes, rapid-toggle ordering in SNR, midnight rollover, SNR archive window 30 vs 31 days, rounding consistency of noise %.

## Onboarding (2026-12-15)
- After sign-in, users with no `onboardingStatus` see "Is this your first time here?" (Yes / No).
- Yes → 8-step spotlight tour (translucent glass card, dimmed overlay, Back/Next/Skip, keys: ← → Esc), visits Diary, SNR, Habit Tracker, profile avatar.
- Status saved via POST /api/profile/onboarding (completed | skipped | declined); Replay tour button in Profile view.
- Fixes after review: prompt no longer reopens mid-tour, Skip returns to the starting page, storage errors can't crash the diary or block sign-out.
- Open: answering Yes then reloading before finishing asks again; edit-page drafts aren't kept across section switches.
