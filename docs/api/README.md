# Backend API contract

`openapi.json` is a copy of the Gale backend contract
(`https://gradflow-backend.onrender.com/api/docs-json`). TypeScript types are
generated from it into `src/shared/api/schema.d.ts`.

```bash
npm run api:pull    # download the latest contract and regenerate types
npm run api:types   # regenerate types from the saved contract
```

Use the generated types through `src/shared/api/contract.ts`:

```ts
import type { ApiBody, ApiData } from '@/shared/api/contract';

type Contexts = ApiData<'/api/v1/me/contexts', 'get'>;
type AssignBody = ApiBody<'/api/v1/research-cases/{caseId}/supervisors', 'post'>;
```

Commit `openapi.json` and `schema.d.ts` together, so a diff shows what the backend changed.

## How workspaces are resolved

On sign-in and on page load, `loadSessionUser()` (`src/features/platform/auth/api/live/session.ts`):

1. Restores the session with `GET /auth/session`.
2. Reads `GET /me` and every page of `GET /me/contexts`.
3. Builds the workspaces the person can open:
   - **Platform**: from `platformContext` roles (`platform_admin`, `platform_support`, `operations_viewer`).
   - **Institution Admin**: membership role `institution_admin`.
   - **Graduate School**: any officer role (`graduate_school_*`, `repository_officer`,
     `academic_final_approver`, `graduation_officer`, `hold_manager`, …). The menu then shows only
     the areas those roles use (`src/app/layouts/menus/access.ts`).
   - **Student / Supervisor**: a membership with no officer role. A visible own profile on
     `GET /students` means student; otherwise supervisor. *Interim until the backend confirms how
     to detect these.*
   - **External examiner**: a global account with rows on `GET /external-assignments` or
     `GET /external-invitations` without `X-Institution-Id`.
4. Opens the tab's stored workspace when it is still available, otherwise the highest priority one.

Switching validates the choice with `POST /me/context`, and the choice is kept per tab in
`sessionStorage`. A 401 `AUTHENTICATION_REQUIRED` / `SESSION_EXPIRED` on any non-auth request
signs the app out.

Screens check permissions with `useAccess()` (`hasRole`, `can`).
