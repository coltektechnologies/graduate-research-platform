# Frontend API integration status

The frontend calls the Gale backend only. There is no mock data layer, no sample accounts and no `VITE_ENABLE_MOCKS` switch. All requests go through `gale()` / `galeAll()` in `src/shared/api/gale.ts`, and endpoint paths are built in `src/shared/api/endpoints.ts`.

- Backend docs: https://gradflow-backend.onrender.com/api/docs
- Base path: `/api/v1` (in dev, Vite proxies `/api` to `VITE_API_PROXY_TARGET` so the session cookie stays same-origin)

## Shared conventions

| Concern | Where | Notes |
|---|---|---|
| Envelope and errors | `src/shared/api/gale.ts`, `errors.ts` | Unwraps `{ success, data, meta }`. `ApiError` carries the backend code; `messageForCode` gives readable text and adds a request reference for 5xx errors. |
| Institution scope | `src/shared/api/institutionContext.ts` | Resolved from `GET /me/contexts` and sent as `X-Institution-Id`. |
| Lists | `galeAll()` | Follows cursors until the list ends. |
| Writes | feature API modules | Send `expectedRevision` where the backend asks for it (a stale one returns `409 CONCURRENT_MODIFICATION`) and an `Idempotency-Key` on retryable writes. |
| Uploads | `src/shared/api/upload.ts` | Reserve, PUT to the signed URL with progress and retries, then complete or cancel. |
| Downloads | feature API modules | Signed URLs last about 60 seconds, so they are requested on click. |
| Refresh | `src/shared/utils/emitter.ts` (`dataChanges`) | Writes notify open queries so lists refetch. |
| Session | `src/shared/session/sessionStore.ts` | In memory only. Restored from `GET /auth/session` on load; a 401 signs the user out. |

## Modules

| Area | API module | Backend groups |
|---|---|---|
| Sign in, session, sign out | `features/platform/auth/api/live/` | `/auth/*`, `/me/*` |
| Account and security | `features/platform/account/api/live.ts` | `/me/*`, `/profile-change-requests` |
| Notifications | `features/platform/notifications/api/notificationsApi.ts` | `/notifications` (list, detail, mark read, bulk mark read); unread badge polls every 60s while the tab is visible |
| Platform Admin | `features/platform/platform-admin/api/` | `/platform/*` (institutions, onboarding checks, attestation, admission, staff, settings) |
| Platform Support and operations | `features/platform/live/support.ts`, `platform-support/api/` | `/platform/support*`, `/support-access` |
| Institution Admin | `features/platform/institution-admin/api/` | `/institutions/*`, `/institution-users`, `/academics`, `/enrolments`, `/reports`, `/exports`, `/reminders`, `/audit` |
| Student | `features/lifecycle/students/api/` | `/research-cases/*` (title, working draft, thesis submissions, timeline, supervisors), `/uploads`, `/correction-cycles`, `/post-defense-corrections` |
| Supervisor (academic workspace) | `features/lifecycle/academic-workspace/api/` | `/research-cases`, `/reviews`, `/thesis-versions`, `/correction-cycles`, `/correction-verifications`, `/post-defense-verifications` |
| Graduate School | `features/examination/graduate-school/api/` | `/research-cases`, `/students`, `/academics`, `/graduate-school/submission-validation`, `/correction-cycles`, `/external-*`, `/defense-sessions`, `/defense-slots`, `/defense-attempts`, `/post-defense-corrections`, `/repository/*`, `/graduation`, `/reports` |
| External examiner | `features/examination/external-examiner/api/examinerApi.ts` | `/external-invitations`, `/external-assignments`, `/external-reports` |
| Repository discovery | `features/lifecycle/repository/api/repositoryApi.ts` | `/repository/records` (search, detail, signed download) |

## Not available from the backend yet

These screens exist, but the backend has no endpoint for them. They show a "not available yet" message or hide the action instead of showing made-up data.

| Feature | Behaviour |
|---|---|
| Head of Department workspace: clearance read and decision | HOD can sign in and see the shared academic lists. The clearance page and its decision say they wait for the HOD API. |
| Incident records (Platform Admin, Support, Operations) | Incident detail and updates are refused with a message. |
| Support ticket assignment | No owners are listed and assignment is refused. |
| Support audit event detail | Refused with a message. |
| Platform security defaults | Shown read-only. |
| Tenant branding on sign-in | Default product branding is shown. |
| Email codes for platform two-step verification, recovery codes | Not offered; authenticator app only. |

## Test accounts

Use the UENR-DEV accounts the backend team issued (Institution Admin, Graduate School Admin, Graduate School Staff, Repository Officer, Student, and a no-access account). Don't start password recovery, email verification, invitations or email-based two-step verification with them. Keep the baseline academic records as they are, and agree any large test changes with the backend team first.

## Live check, 24 December 2026

Each UENR-DEV account signed in through the real sign-in page in a browser, and every page in its workspace (plus account, help and notification pages) was opened one by one. Sign in, session restore, workspace choice and sign out work for each account.

| Account | Opens | Menu | Result |
|---|---|---|---|
| Institution Administrator | Administration | Dashboard, Users, Academic setup, Workflows, Support, Audit | All 23 admin pages load. |
| Graduate School Administrator | Graduate School dashboard | Research, examination and administration sections | All 24 Graduate School pages load. |
| Graduate School Staff | Graduate School dashboard | Same, without Supervisors and Reports & exports | All pages load; pages outside the role show a "Not part of your role" notice. |
| Repository Officer | Repository processing | Repository and Support | Repository pages load; other pages show the role notice. |

Fixed during the check:

- Audit, reports and support lists asked for 100 rows where the backend allows 50, so the Audit and Reports pages failed with 400. Page sizes now follow each endpoint's limit (`src/shared/api/pageLimit.ts`).
- The Graduate School dashboard hid its counts when the role could not read reports. It now counts the research cases the person can see.
- Pages that the backend withholds from a role (403) now say so instead of showing "Something went wrong".

Findings for the backend team:

- No test account holds `report_exporter`, so `/reports/*` returns 403 for all of them.
- No test account can create students or enrolments, and the Graduate School accounts cannot read academic years (needed to create a defense session). The Graduate School Administrator holds only `role.assign`, `scope.assign`, `academic_directory.read` and `academic_structure.read`.
- The institution has no students, enrolments or research cases, so no workflow beyond the empty queues can be exercised. Student, supervisor and external examiner test accounts (or the grants to create them) are needed for a full cycle.

## Findings after the live check

- **Academic directory has no write API.** `/academics` offers only reads, and the UENR-DEV directory is empty, so no supervisor or external examiner can be assigned. The backend team must add academics.
- **Student admission is switched off.** `POST /students` returns 503 on UENR-DEV ("Admission is controlled by deployment gates"). Student intake now shows the backend's own message and request reference.
- **Fresh sign-in window.** Setup, role and invitation changes are refused with `403 FORBIDDEN` "Sign in again for recent verification" about 10 minutes after a password sign-in. The app explains this and asks the person to sign in again.
- **Academic Coordinator needs a department or programme.** At institution or school scope the backend refuses it ("Current institution authority is required"). The Roles page now asks which department or programme.
- **Stale CSRF cookie.** An old `gradflow_csrf` cookie made every save fail. The client now retries with each CSRF cookie it holds and asks for a fresh sign-in if none matches.

## Hosting on Vercel

`vercel.json` forwards `/api/*` to the backend and serves `index.html` for every other path. No environment variables or keys are required; the defaults in `.env.example` apply.

- The backend team must add the hosted address (for example `https://graduate-research-platform.vercel.app`) to the approved origins, or sign-in and saves fail with `CSRF_VALIDATION_FAILED`.
- Vercel's Hobby plan does not deploy a private organisation repository from Git ("Cannot deploy from a private GitHub organization repository on the Hobby plan"). Use a Pro team, or deploy with the Vercel CLI (`vercel --prod`).
