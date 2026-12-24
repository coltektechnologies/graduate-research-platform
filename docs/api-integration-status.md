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

Read-only check with the UENR-DEV accounts against the live backend. Sign in, session restore, workspace choice and sign out work for each account.

| Account | Workspace | Result |
|---|---|---|
| Institution Administrator | Institution Admin | Configuration, schools, departments, programmes, academic years, users (4), audit, support, reminder rules and profile changes all load. |
| Graduate School Administrator | Graduate School | Every queue loads: cases, students, academics, validation, corrections, external examination, defenses, post-defense, repository, graduation. |
| Graduate School Staff | Graduate School | Same as the administrator, except the academic directory (`/academics`), which the backend withholds from staff. |
| Repository Officer | Graduate School | Repository search and processing queue load. |

Findings for the backend team:

- No test account holds `report_exporter`, so `/reports/*` returns 403 for all of them. The dashboard and reports screens show a "restricted" notice in that case.
- The institution has no students, enrolments or research cases yet, so no workflow beyond the empty queues can be exercised. Student, supervisor and external examiner test accounts are needed for a full cycle.
