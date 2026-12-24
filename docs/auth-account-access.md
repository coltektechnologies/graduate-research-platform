# Authentication and account page access

Sign in, session restore, sign out and the account pages call the Gale backend (`/api/v1/auth/*` and `/api/v1/account/*`). The session is a backend cookie; the app keeps the signed-in user in memory only and restores it from `GET /auth/session` on load.

## Sign in

| Page | Route | Use |
|---|---|---|
| Institution sign in | `/sign-in` | Students, supervisors, HODs, Institution Admins, Graduate School Officers, and Examiners |
| Platform sign in | `/platform/sign-in` | Platform Admins, Platform Support, and Operations Viewers; continues to MFA |
| Platform MFA setup | `/platform/mfa-setup` | Setup screen after first platform sign in |
| Platform MFA verify | `/platform/verify` | Verification screen for returning platform users |
| Signed-in role home | `/app` | Redirects to the current role's home page |

Sign in with an account the backend team issued. Platform roles are told by the backend to set up or verify MFA, and the app follows that step.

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
| Accept invitation | `/invitation?token=<token from the invitation email>` |
| Expired invitation page | `/invitation/expired` |
| Access unavailable | `/access-unavailable` |

## Implementation status

Every route listed above has a page wrapper and a feature screen backed by `src/features/platform/auth/api/live/` and `src/features/platform/account/api/live.ts`. The backend does not offer these yet, so the screens hide or refuse them:

- Tenant branding on the sign-in page (the default product branding is shown).
- Email codes for platform two-step verification (authenticator app only).
- Recovery codes.

Do not start password recovery, email verification, invitations or email-based two-step verification with the shared UENR-DEV test accounts.
