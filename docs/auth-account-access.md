# Authentication and account page access

The authentication and account screens currently use the local mock stores. They do not send email, persist a real password, or authenticate against the backend. You can use these routes while the backend integration is being prepared.

## Sign in

| Page | Route | Use |
|---|---|---|
| Institution sign in | `/sign-in` | Students, supervisors, HODs, Institution Admins, Graduate School Officers, and Examiners |
| Platform sign in | `/platform/sign-in` | Platform Admins, Platform Support, and Operations Viewers; continues to MFA |
| Platform MFA setup | `/platform/mfa-setup` | Setup screen after first platform sign in |
| Platform MFA verify | `/platform/verify` | Verification screen for returning platform users |
| Signed-in role home | `/app` | Redirects to the current role's home page |

Use any listed sample email and a password of at least 8 characters. For institution sign in, use one of these sample accounts:

| Role | Email |
|---|---|
| Institution Admin | `adwoa.boateng@uenr.edu.gh` |
| Student | `frederick@uenr.edu.gh` |
| Supervisor | `ama.mensah@uenr.edu.gh` |
| HOD | `kwabena.asante@uenr.edu.gh` |
| Graduate School Officer | `esi.kwarteng@uenr.edu.gh` |
| Examiner | `yaw.darko@gmail.com` |

Platform sign in uses these sample accounts:

| Role | Email | Next step |
|---|---|---|
| Platform Admin | `kojo.owusu@coltektechnologies.io` | MFA verification |
| Platform Support | `kojo.mensah@coltektechnologies.io` | MFA verification |
| Operations Viewer | `kwame.mensah@coltektechnologies.io` | MFA setup |

For mock MFA, enter any six-digit code except `000000`. The email-code option does not send email; request the code in the screen first, then use any accepted six-digit code. There are three attempts before the mock flow is rate limited.

To preview the suspended-account state on `/sign-in`, use `kojo.asare@uenr.edu.gh` with any password of at least 8 characters. This is a seeded suspended address and is intentionally not an active sample account.

## Account and recovery pages

These pages require a signed-in session:

| Page | Route |
|---|---|
| Profile | `/app/account/profile` |
| Security and password | `/app/account/security` |
| Appearance | `/app/account/appearance` |
| Switch academic context | `/app/account/academic-context` |
| Request official-detail change | `/app/account/profile/change-request` |
| Sign out | `/app/account/sign-out` |

Signed-out recovery and invitation routes:

| Page | Route |
|---|---|
| Forgot password | `/forgot-password` |
| Reset-link confirmation | `/forgot-password/sent` |
| Create/reset password | `/reset-password` |
| Accept invitation | `/invitation?token=inv-uenr-2026` |
| Expired invitation example | `/invitation?token=inv-uenr-expired` |
| Expired invitation page | `/invitation/expired` |
| Access unavailable | `/access-unavailable` |

The reset-link screen is a mock confirmation and does not send a message. Password creation and invitation activation require at least 12 characters in the mock flow. The active invitation sample is `inv-uenr-2026`; the expired sample is `inv-uenr-expired`.

## Mock email override

To use your own email address for a sample role, set `VITE_TEST_ACCOUNTS` in `.env.local`, for example:

```dotenv
VITE_TEST_ACCOUNTS=STUDENT=you@example.com,PLATFORM_ADMIN=admin@example.com
```

Supported role keys are `PLATFORM_ADMIN`, `PLATFORM_SUPPORT`, `OPERATIONS_VIEWER`, `INSTITUTION_ADMIN`, `STUDENT`, `SUPERVISOR`, `HOD`, `GRADUATE_SCHOOL_OFFICER`, and `EXAMINER`. Restart the dev server after changing the variable.

## Implementation status

Every route listed above has a page wrapper and a feature screen. Auth and account APIs currently call mock query/mutation functions directly, so setting `VITE_ENABLE_MOCKS=false` does not switch these particular flows to a backend. Their API functions are the integration boundary for the later cookie-based backend work.
