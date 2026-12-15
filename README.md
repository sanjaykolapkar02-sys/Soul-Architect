# Soul Architect

Link : https://dev-preview-1147.emergent.host/?utm_source=share

> **A personal system for reflection, focus, and long-term
> consistency.**

Soul Architect is a responsive, single-page web application designed to
help one person understand their day, identify what matters, and stay
consistent with a meaningful commitment.

It is a solo-built, single-account personal project. Version 1 does not
include social features, sharing, a public marketing page, multi-habit
tracking, or installable PWA behavior.

------------------------------------------------------------------------

## Table of Contents

-   [Product at a Glance](#product-at-a-glance)
-   [Architecture Overview](#architecture-overview)
-   [Technology Stack](#technology-stack)
-   [Application Structure](#application-structure)
-   [Authentication and Access](#authentication-and-access)
-   [Data Architecture](#data-architecture)
-   [Feature Architecture](#feature-architecture)
-   [Business Rules and Invariants](#business-rules-and-invariants)
-   [UI and Design Architecture](#ui-and-design-architecture)
-   [Data Access and State
    Boundaries](#data-access-and-state-boundaries)
-   [Environment and Deployment](#environment-and-deployment)
-   [Development Workflow](#development-workflow)
-   [Version 1 Scope Boundaries](#version-1-scope-boundaries)
-   [Open Decisions](#open-decisions)
-   [Related Documentation](#related-documentation)

------------------------------------------------------------------------

## Product at a Glance

The application has three independent but philosophically connected
sections:

  -----------------------------------------------------------------------
  Section                 Responsibility          Core question
  ----------------------- ----------------------- -----------------------
  **Diary**               Unstructured and        What happened, and what
                          prompted daily          am I thinking?
                          reflection              

  **SNR (Signal-to-Noise  Daily task triage and   What actually matters
  Ratio)**                commitment to important today?
                          work                    

  **Habit Tracker**       A single 110-day        Am I staying consistent
                          commitment with a       with what I committed
                          defined recovery        to?
                          mechanism               
  -----------------------------------------------------------------------

The sections are accessed through persistent top-level navigation tabs.
After authentication, the Diary is the default section.

### Platform characteristics

-   Responsive website for desktop and mobile browsers.
-   React single-page application; switching the main sections does not
    reload the page.
-   Login/signup is the first screen shown in v1; there is no public
    landing page.
-   Google sign-in and phone-number OTP authentication.
-   User data is scoped to the authenticated Firebase user.
-   Firestore provides cross-device data availability; no separate
    synchronization service is planned.

------------------------------------------------------------------------

## Architecture Overview

Soul Architect uses a **client application + Firebase
Backend-as-a-Service** architecture. There is no custom Node/Express
application server in the v1 design.

``` text
                         ┌──────────────────────────┐
                         │       User Browser       │
                         │     Desktop / Mobile     │
                         └────────────┬─────────────┘
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │       Vercel Hosting     │
                         │    React SPA (Vite)      │
                         └────────────┬─────────────┘
                                      │
                    ┌─────────────────┴─────────────────┐
                    │                                   │
                    ▼                                   ▼
        ┌────────────────────────┐         ┌────────────────────────┐
        │   Firebase Auth        │         │   Cloud Firestore      │
        │                        │         │                        │
        │ - Google sign-in       │         │ - User profile         │
        │ - Phone OTP            │         │ - Diary entries        │
        │ - Persistent session   │         │ - Custom questions     │
        └───────────┬────────────┘         │ - Daily SNR logs        │
                    │                      │ - Habit and day logs    │
                    └──────────┬───────────┴────────────────────────┘
                               │
                               ▼
                  Authenticated user's UID
                  scopes that user's data
```

### Architectural principles

1.  **Keep the backend managed.** Firebase provides authentication and
    persistence; do not introduce a custom server unless a concrete
    requirement justifies it.
2.  **Organize code by feature.** Diary, SNR, and Habit Tracker own
    their feature-specific UI and logic.
3.  **Centralize persistence.** Feature components should use shared
    Firestore helper functions rather than embedding Firestore queries
    throughout the UI.
4.  **Enforce product constraints at write boundaries.** Important
    limits and locking rules must not exist only as disabled UI
    controls.
5.  **Keep one source codebase.** Development and production use the
    same React application; the Firebase environment changes.
6.  **Build incrementally.** Complete, verify, commit, and document one
    milestone before starting the next.

------------------------------------------------------------------------

## Technology Stack

  -----------------------------------------------------------------------
  Layer                   Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React (JavaScript)      Component-based
                                                  single-page application

  Build tooling           Vite                    Local development
                                                  server and production
                                                  build

  Routing                 React Router            Public login route and
                                                  protected application
                                                  route

  Styling                 Tailwind CSS            Utility styling and
                                                  semantic theme tokens

  Authentication          Firebase Authentication Google and phone OTP
                                                  sign-in

  Database                Cloud Firestore         User profile and
                                                  feature data

  Hosting                 Vercel                  Web application
                                                  deployment

  Version control         Git and GitHub          Source history and
                                                  milestone commits

  Icons                   One consistent          Navigation and action
                          React-compatible icon   iconography
                          library (planned:       
                          Lucide)                 
  -----------------------------------------------------------------------

**Language:** JavaScript, not TypeScript.

**Backend:** No custom Express/Node server is part of the v1
architecture. Firebase is the Backend-as-a-Service.

------------------------------------------------------------------------

## Application Structure

The project follows a feature-first structure. The following is the
intended structure described by the development plan; it is an
architectural target, not a claim that every file already exists.

``` text
src/
├── app/
│   ├── App.jsx
│   └── routes.jsx
│
├── assets/
│
├── components/
│   └── ui/
│       ├── Button.jsx
│       ├── Card.jsx
│       ├── Input.jsx
│       ├── Modal.jsx
│       ├── Tabs.jsx
│       ├── Timeline.jsx
│       └── Skeleton.jsx
│
├── features/
│   ├── diary/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── snr/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── utils/
│   │
│   └── habit/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── services/
│       └── utils/
│
├── firebase/
│   ├── config.js
│   └── firestore.js
│
├── contexts/
│   └── AuthContext.jsx
│
├── hooks/
│
├── utils/
│
├── constants/
│   └── index.js
│
└── styles/
```

### Folder responsibilities

-   `app/`: application composition and route configuration.
-   `components/ui/`: reusable, feature-agnostic UI components. These
    should not contain Diary, SNR, or Habit business rules.
-   `features/`: feature-owned pages, components, hooks, services, and
    utilities.
-   `firebase/`: Firebase initialization and centralized Firestore
    access helpers.
-   `contexts/`: application-wide React contexts, including
    authenticated user state.
-   `hooks/`: shared hooks that are not specific to one feature.
-   `utils/`: shared pure utility functions, such as date formatting.
-   `constants/`: immutable application constants, including the default
    Diary question set.
-   `styles/`: global styles and Tailwind entry points.

Feature-specific logic should remain inside its feature folder. Shared
UI belongs in `components/ui/`, not duplicated across features.

------------------------------------------------------------------------

## Authentication and Access

### Supported providers

-   Google Sign-In.
-   Phone number with OTP verification.

Email/password and passkey sign-in are not part of v1.

### Authentication flow

``` text
App starts
   │
   ▼
Show login/signup screen
   │
   ├── Google sign-in
   │
   └── Phone number → OTP verification
             │
             ▼
       Firebase Auth session
             │
             ▼
       AuthContext exposes user
             │
             ▼
       Protected application route
             │
             ▼
       Diary (default section)
```

### Access rules

-   The login route is public.
-   The main application route requires an authenticated user.
-   Firebase Auth session persistence keeps the user signed in across
    visits.
-   Every Firestore read and write must be scoped to the authenticated
    user's UID.
-   A user must not be able to read or modify another user's data.

Firestore security rules are a required security boundary; hiding data
in the UI is not sufficient.

------------------------------------------------------------------------

## Data Architecture

All application data is stored under the authenticated user's document.

``` text
users/{uid}
├── profile
│
├── diaryEntries/{entryId}
│
├── customQuestions/{questionId}
│
├── snrLogs/{date}
│
├── habit/{habitId}
│
└── habitLogs/{habitId}/days/{date}
```

This nested layout keeps each user's data naturally scoped and supports
security rules based on `users/{uid}/...`.

### 1. User profile

`users/{uid}`

  Field           Description
  --------------- -------------------------------------------------
  `displayName`   User display name
  `email`         Email when available from the identity provider
  `phone`         Phone number when available
  `createdAt`     Account/profile creation timestamp

### 2. Diary entries

`users/{uid}/diaryEntries/{entryId}`

  Field         Type                       Description
  ------------- -------------------------- ----------------------------------------
  `date`        string (`YYYY-MM-DD`)      Entry's calendar date
  `type`        `"free"` or `"question"`   Entry mode
  `title`       string                     Free-write title
  `content`     string                     Free-write body
  `answers`     array                      Question answers and question metadata
  `createdAt`   timestamp                  Creation time
  `updatedAt`   timestamp                  Last update time

Question answer objects have this shape:

``` js
{
  questionId,
  questionText,
  answerText,
  isCustomQuestion
}
```

The fixed default questions live in application code as a constant. They
are not stored in Firestore. Only user-created custom questions are
persisted.

### 3. Custom questions

`users/{uid}/customQuestions/{questionId}`

``` js
{
  text: string,
  createdAt: timestamp
}
```

Custom questions are additive: they appear alongside the fixed default
question set. The defaults cannot be edited or removed by the user.

### 4. SNR daily logs

`users/{uid}/snrLogs/{date}`

The date is the document ID (for example, `2026-08-03`), enforcing one
log document per calendar day by design.

``` js
{
  tasks: [
    {
      taskId,
      text,
      isSignal: boolean,
      isCompleted: boolean
    }
  ],
  taskListFrozenAt: timestamp | null,
  signalFrozenAt: timestamp | null,
  signalCount: number,
  totalCount: number,
  noisePercentage: number,
  submittedAt: timestamp
}
```

`noisePercentage` is derived from the number of non-signal tasks:

``` text
noisePercentage = ((totalCount - signalCount) / totalCount) * 100
```

The UI presents the corresponding signal/noise split as a ratio bar.

### 5. Habit definition

`users/{uid}/habit/{habitId}`

``` js
{
  name: string,
  startDate: string,
  durationDays: 110,
  toleranceRange: {
    description: string,
    thresholdValue: number,
    unit: string
  },
  makeupActions: [string],
  status: "active" | "completed",
  createdAt: timestamp
}
```

Only one habit may be active at a time. The commitment duration is fixed
at 110 days.

### 6. Habit day logs

`users/{uid}/habitLogs/{habitId}/days/{date}`

``` js
{
  status: "done" | "missed" | "madeUp",
  metRange: boolean,
  makeupActionTaken: string | null,
  loggedAt: timestamp
}
```

The `madeUp` state records a recovered day distinctly from a day
completed normally. It still counts as a streak continuation.

------------------------------------------------------------------------

## Feature Architecture

### Diary

**Purpose:** daily reflection in either free-write or question-based
form.

Main responsibilities:

-   Free-write entry with title and open text area.
-   Question-based entry using fixed default questions plus custom
    questions.
-   Date-grouped archive using a connected vertical timeline.
-   Edit existing entries using the original writing interface.
-   Save changes or cancel and return to the archive.

The default question set is a code constant. Custom questions are loaded
from and saved to Firestore.

### SNR (Signal-to-Noise Ratio)

**Purpose:** force a deliberate distinction between everything on the
task list and the few tasks that truly matter.

Daily flow:

1.  Add up to 15 tasks.
2.  Save and confirm the task list.
3.  The task list becomes frozen.
4.  Mark must-do tasks as signal.
5.  Confirm the signal selection.
6.  Signal selection becomes frozen.
7.  Mark tasks complete during the day.
8.  Celebrate when all signal tasks are complete.

The archive shows the last 30 days in the same timeline pattern as the
Diary archive.

### Habit Tracker

**Purpose:** support one long-term commitment without treating every
imperfect day as failure.

Main responsibilities:

-   Set one habit for a fixed 110-day period.
-   Define a user-specific tolerance range at setup.
-   Define preset makeup actions at setup.
-   Log each day in the 110-day calendar.
-   Calculate the current streak.
-   Distinguish normal completion, missed days, and recovered days.

Streak behavior:

  -----------------------------------------------------------------------
  Status                  Meaning                 Streak effect
  ----------------------- ----------------------- -----------------------
  `done`                  Habit completed or      Continues
                          tolerance range met     

  `missed`                Goal and tolerance      Breaks
                          range not met; no       
                          makeup recovery         
                          completed               

  `madeUp`                Preset makeup action    Continues
                          completed for a missed  
                          day                     
  -----------------------------------------------------------------------

After 110 days, the habit becomes completed and the user may start
another commitment.

------------------------------------------------------------------------

## Business Rules and Invariants

These rules define product behavior. They must be protected in the
data-write layer, not only represented through UI state.

### SNR invariants

-   No more than 15 tasks per day.
-   One SNR log per calendar day.
-   After `taskListFrozenAt` is set, task text and task count cannot
    change.
-   After `signalFrozenAt` is set, `isSignal` flags cannot change.
-   Task completion (`isCompleted`) remains editable after the freezes.
-   No second entry or late task additions for that day.

### Diary invariants

-   Default questions are immutable application constants.
-   Custom questions are stored separately and are additive.
-   Archive entries are grouped by date.
-   Editing an archive item opens the writing page in edit mode; it does
    not expand inline.

### Habit invariants

-   Only one active habit at a time.
-   `durationDays` is always 110.
-   The tolerance range and makeup actions are defined at habit
    creation.
-   `done` and `madeUp` continue the streak.
-   `missed` breaks the streak.
-   A completed 110-day habit can be followed by a new commitment.

### Data access boundary

All feature reads and writes should go through helper functions in
`src/firebase/firestore.js` (or feature services that call those
helpers). Components should not contain ad hoc Firestore queries.

Firestore security rules must restrict access to the signed-in user's
own subtree.

------------------------------------------------------------------------

## UI and Design Architecture

The design system is intentionally consistent across all features.

### Layout

-   Dark mode only.
-   Centered content column with generous side margins.
-   Top navigation tabs for Diary, SNR, and Habit Tracker.
-   Profile avatar on the right side of the top bar.
-   Top navigation scrolls with page content; it is not sticky.
-   Main section changes replace the center content without a full page
    reload.
-   Rounded surfaces and controls; the avatar is circular.

### Color system

Use semantic Tailwind theme tokens rather than hardcoded color values.

  Token              Intended use
  ------------------ -------------------------------
  `background`       App background
  `surface`          Cards, panels, and inputs
  `primary`          Main accent and active states
  `primary-hover`    Primary hover state
  `border`           Borders and dividers
  `text`             Main text
  `text-secondary`   Secondary text and metadata
  `success`          Positive states
  `warning`          Caution and recovered states
  `danger`           Missed/negative states

The exact hex values are still an open decision; do not invent or
hardcode them in feature components.

### Motion and loading

-   Use skeleton loaders only when a real asynchronous fetch is in
    progress.
-   SNR task completion uses a strikethrough animation.
-   Completing all signal tasks triggers a confetti/celebration
    animation.
-   Other transitions should remain understated.

### Responsive behavior

  Breakpoint                Width
  ------------ ------------------
  Mobile                 0--639px
  Tablet              640--1023px
  Laptop             1024--1279px
  Desktop        1280px and above

The three navigation tabs remain at the top on mobile; they do not
become a bottom tab bar. The profile menu becomes a full-screen mobile
view.

### Profile menu

The profile menu contains exactly:

1.  Profile view
2.  Diary archives
3.  SNR archives

Habit history remains inside the Habit Tracker section.

------------------------------------------------------------------------

## Data Access and State Boundaries

The intended responsibility split is:

  -----------------------------------------------------------------------
  Layer                               Owns
  ----------------------------------- -----------------------------------
  React pages                         Compose feature screens and
                                      coordinate page-level states

  Feature components                  Feature-specific presentation and
                                      user interaction

  Feature hooks                       Reusable feature state/behavior

  Feature services                    Feature-level operations where
                                      useful

  `firebase/firestore.js`             Centralized Firestore reads/writes
                                      and write-boundary validation

  `AuthContext`                       Current Firebase authenticated user

  `constants/`                        Immutable defaults such as the
                                      Diary question set

  `utils/`                            Shared pure helpers
  -----------------------------------------------------------------------

Guidelines:

-   Obtain the current user from the shared authentication context.
-   Scope data operations to that user's UID.
-   Keep Firestore query details out of presentational components.
-   Validate limits and state transitions before writing.
-   Keep derived values (such as SNR percentages and habit streaks)
    consistent with the underlying records.
-   Avoid building a separate synchronization layer; Firestore is the
    persistence and cross-device data layer.

------------------------------------------------------------------------

## Environment and Deployment

### Environments

The development plan specifies:

-   One React codebase.
-   A dedicated **Development Firebase project** for day-to-day
    implementation.
-   A separate **Production Firebase project** used for final
    deployment.
-   Matching Authentication and Firestore configuration across the two
    Firebase projects.
-   No production user data should be accessed by development work.

> **Documentation reconciliation:** The older Technical Architecture and
> Open Questions documents describe Firebase environment separation as
> undecided. The later Development Manual resolves this by specifying
> separate Development and Production Firebase projects. This README
> follows the later implementation decision.

### Configuration

Firebase configuration values must be supplied through environment
variables and must not be committed as source-controlled secrets.

The development plan uses the same `VITE_` variable names for local and
Vercel configuration, with environment-specific values.

Example variable names should be taken from the actual Firebase
initialization implementation; do not assume this README defines the
final variable list.

### Deployment flow

1.  Complete all development milestones against the Development Firebase
    project.
2.  Verify all features and security rules in development.
3.  Configure Production Firebase values in Vercel.
4.  Connect the GitHub repository to Vercel and deploy.
5.  Deploy Firestore security rules to Production.
6.  Verify Google Sign-In and Phone OTP on the production domain.
7.  Smoke-test Diary, SNR, and Habit Tracker end-to-end.
8.  Confirm production is connected only to Production Firebase data.

The planned hosting platform is Vercel. Detailed CI/CD customization is
not defined in the architecture documents; the development plan expects
Vercel's Git integration/default deployment flow.

------------------------------------------------------------------------

## Development Workflow

Development is milestone-first. Do not generate or implement the entire
application in one pass.

Every milestone follows:

``` text
Plan
  ↓
Build
  ↓
Verify
  ↓
Commit
  ↓
Update Documentation
  ↓
Continue
```

A milestone is not complete until its verification checklist passes.

### Working rules

-   Build one milestone at a time.
-   Give implementation work the relevant sections of the product,
    design, and technical documents.
-   Identify the folders and files expected to change before
    implementation.
-   Keep changes scoped to the current milestone.
-   Verify behavior, responsive layouts, loading/error states, imports,
    and console output.
-   Make one Git commit per completed milestone.
-   Update project documentation when implementation decisions change or
    gaps are discovered.

### Planned milestone sequence

The Development Manual defines a 12-milestone build, broadly progressing
through:

1.  Development environment
2.  Firebase projects and configuration
3.  Project architecture
4.  Shared design-system components
5.  Authentication
6.  Application shell and navigation
7.  Firestore collections and security rules
8.  Diary
9.  SNR
10. Habit Tracker
11. Final verification/polish
12. Production deployment

Refer to `05-development-manual.md` for the full tasks, prerequisites,
expected outputs, and verification checklists for each milestone.

------------------------------------------------------------------------

## Version 1 Scope Boundaries

The following are intentionally excluded from v1:

-   Public marketing or Discover landing page.
-   Social, sharing, or multi-user collaboration features.
-   Multiple active habits.
-   Installable PWA, offline mode, and service worker.
-   Editing SNR tasks after task-list confirmation.
-   Changing SNR signal selection after confirmation.
-   Editing or deleting the fixed default Diary questions.
-   Email/password or passkey authentication.
-   Custom Node/Express/MongoDB backend.
-   Firebase Cloud Functions unless a future requirement warrants them.

A future change to these boundaries should be treated as an explicit
product and architecture decision.

------------------------------------------------------------------------

## Open Decisions

The project decision log currently identifies these unresolved items:

1.  **Final app name.** The documentation still uses `[App Name TBD]`.
2.  **Exact color hex values.** Semantic Tailwind token names and roles
    are defined, but the concrete values are not finalized.

The Development Manual specifies separate Development and Production
Firebase projects. This supersedes the older unresolved wording in the
Technical Architecture and Open Questions documents.

Review `04-open-questions.md` before making decisions that affect
branding, theme tokens, or environment setup.

------------------------------------------------------------------------

## Related Documentation

The detailed source-of-truth documents are:

  -----------------------------------------------------------------------
  Document                            Responsibility
  ----------------------------------- -----------------------------------
  `01-product-overview.md`            Product purpose, features, user
                                      flows, and behavioral rules

  `02-design-system.md`               Visual language, layout, colors,
                                      responsive behavior, and motion

  `03-technical-architecture.md`      Technology stack, Firebase data
                                      model, authentication, and
                                      technical constraints

  `04-open-questions.md`              Unresolved and resolved project
                                      decisions

  `05-development-manual.md`          Milestone-by-milestone
                                      implementation and verification
                                      process
  -----------------------------------------------------------------------

When this README conflicts with a detailed source document, check the
relevant document and the latest recorded decision. Update the
documentation when an implementation decision changes.

------------------------------------------------------------------------

*This README describes the intended v1 architecture from the project
documentation. It should be kept synchronized with the implementation as
milestones are completed.*
