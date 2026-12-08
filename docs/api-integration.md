# Integrating a backend API

How to move a feature from mock data to the Gale backend. Notifications is the finished reference: copy its pattern for your own module.

- Backend docs (Swagger): https://gradflow-backend.onrender.com/api/docs
- Who integrates what: [Gale API integration map](https://claude.ai/artifact/5hZcCS2SN2yyN3BMfRB762)
- Reference module: `src/features/platform/notifications/`

---

## 1. How it fits together

```
Screen (components/)            never changes when you integrate
   │  uses
Hook (hooks/)                   useQuery(key, fetcher, subscribe)
   │  calls
API file (api/xxxApi.ts)        the ONLY file that changes
   │  if APP_CONFIG.useMocks → mockQuery / mockMutation (mock store)
   │  else                   → gale(...) (real backend)
Shared client (src/shared/api)  cookies, CSRF, headers, envelope, errors
```

Rule of thumb: **keep every exported function's name, arguments and return type the same.** If the backend's shape differs from what your screen uses, convert it inside the API file with a small mapper. Then your hooks and screens keep working untouched.

### What the shared client already does for you

| Concern | Handled by | You do |
|---|---|---|
| Base URL (`/api/v1`) | `APP_CONFIG.apiBaseUrl` | Nothing. Pass paths like `/notifications`. |
| Session cookie | `credentials: 'include'` | Nothing |
| `X-CSRF-Token` on POST/PUT/PATCH/DELETE | Read from the CSRF cookie | Nothing |
| `X-Institution-Id` | `institutionId` option | Pass `institutionId: await resolveInstitutionId()` |
| `Idempotency-Key` | `idempotent` option | Pass `idempotent: true` |
| `{ success, data, meta }` envelope | Unwrapped automatically | Use the returned `data` |
| `{ success: false, error }` | Thrown as `ApiError` (`status`, `code`, `message`, `details`, `requestId`) | Catch it where you need to |
| Timeout and network errors | `ApiError` with code `TIMEOUT` / `NETWORK_ERROR` | Nothing |

---

## 2. One-time setup on your machine

1. Copy `.env.example` to `.env.local` (it is git-ignored).
2. To call the real backend, set:

   ```bash
   VITE_ENABLE_MOCKS=false
   ```

   Leave it `true` (or unset) to work on mocks.
3. Restart `npm run dev`. In dev, Vite proxies `/api` to `VITE_API_PROXY_TARGET` (default: the Render backend), so cookies work on `localhost`.
4. The Render backend sleeps when idle. The first request can take 30–60 seconds.

> **Important:** `VITE_ENABLE_MOCKS=false` switches **every integrated feature** to the backend at once. Features that are not integrated yet keep using mocks either way.

---

## 3. Step by step

### Step 1: Find your endpoints

Open Swagger and find each endpoint your API file needs. For each one, note:

- Method and path (e.g. `GET /api/v1/notifications`). Drop the `/api/v1` prefix in code.
- **Parameters → header**: is `x-institution-id`, `idempotency-key` or `x-csrf-token` listed?
- **Parameters → query**: filters, `limit`, `after` (cursor).
- **Request body** schema.
- **Responses → 200/201** schema: what is inside `data`.
- **Error codes** in the 4xx descriptions (e.g. `CONFLICT`, `BUSINESS_RULE_VIOLATION`).

If an endpoint you need is missing, **stop and tell the backend team**. Do not guess a path.

### Step 2: Add the paths to the endpoint map

`src/shared/api/endpoints.ts`

```ts
export const ENDPOINTS = {
  platform: {
    // ...
    notifications: {
      list: '/notifications',
      detail: (id: string) => `/notifications/${encodeURIComponent(id)}`,
      markRead: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
      markReadBulk: '/notifications/read-bulk',
    },
  },
};
```

Always `encodeURIComponent` ids in paths.

### Step 3: Make your types match the backend

In `types/index.ts`, copy the response schema from Swagger. Field names and nullability must match exactly.

```ts
// src/features/platform/notifications/types/index.ts
export type NotificationKind = 'support_access.requested' | 'support.ticket_updated';

/** One notification, exactly as GET /api/v1/notifications returns it. */
export interface AppNotification {
  id: string;
  kind: NotificationKind;
  resourceId: string;
  createdAt: string;
  readAt: string | null;
  emailStatus: string | null;
}

export interface NotificationPage {
  items: AppNotification[];
  optionalEmail: boolean;
  nextCursor: string | null;
}
```

If your screens already use a different "view" type, keep it and add a mapper in the API file (Step 4) instead of rewriting the screens.

### Step 4: Switch the API file

Keep the mock code as the fallback, and add the real call next to it.

```ts
// src/features/platform/notifications/api/notificationsApi.ts
import { createEmitter, dataChanges, mockMutation, mockQuery, nowIso } from '@/mocks';
import { notificationsTable } from '@/mocks/platform/notifications';
import { ENDPOINTS, gale, resolveInstitutionId } from '@/shared/api';
import { APP_CONFIG } from '@/shared/config/app';
import type { AppNotification, NotificationPage, NotificationQuery } from '../types';

const USE_MOCKS = APP_CONFIG.useMocks;

/** Real-backend writes notify this so open lists refetch, like the mock store does. */
const backendChanges = createEmitter();
export const subscribeToNotifications = USE_MOCKS ? dataChanges.subscribe : backendChanges.subscribe;

const requireInstitution = async (): Promise<string> => {
  const institutionId = await resolveInstitutionId();
  if (!institutionId) throw new Error('No institution workspace is selected for this tab.');
  return institutionId;
};

// READ: GET with query params and the institution header
export async function listNotifications(query: NotificationQuery = {}): Promise<NotificationPage> {
  if (USE_MOCKS) return mockQuery(() => mockPage(query));

  return gale<NotificationPage>(ENDPOINTS.platform.notifications.list, {
    query: { limit: query.limit, after: query.after, unread: query.unread ? 'true' : undefined },
    institutionId: await requireInstitution(),
  });
}

// WRITE: POST; CSRF is added automatically. Notify listeners afterwards.
export async function markNotificationRead(id: string): Promise<void> {
  if (USE_MOCKS) return mockMutation(() => mockMarkRead([id]));

  await gale<void>(ENDPOINTS.platform.notifications.markRead(id), {
    method: 'POST',
    institutionId: await requireInstitution(),
  });
  backendChanges.notify();
}
```

**Templates for other cases:**

```ts
// Create with a body and an Idempotency-Key (when Swagger lists it)
export async function createProgramme(input: ProgrammeInput): Promise<Programme> {
  if (USE_MOCKS) return mockMutation(() => /* existing mock code */);
  const institutionId = await requireInstitution();
  const created = await gale<Programme>(ENDPOINTS.platform.programmes.list(institutionId), {
    method: 'POST',
    body: input,
    institutionId,
    idempotent: true,
  });
  backendChanges.notify();
  return created;
}

// Update
await gale<Programme>(ENDPOINTS.platform.programmes.detail(institutionId, id), {
  method: 'PATCH',
  body: changes,
  institutionId,
});

// Need meta (e.g. requestId) as well as data
import { galeRequest } from '@/shared/api';
const { data, meta } = await galeRequest<Programme[]>(path, { institutionId });

// Backend shape differs from the screen's view type: map it here
const toView = (dto: ProgrammeDto): ProgrammeView => ({ id: dto.id, name: dto.displayName /* ... */ });
return (await gale<ProgrammeDto[]>(path, { institutionId })).map(toView);
```

### Step 5: Check the hook

Hooks use `useQuery` with the subscribe function from the API file, so lists refetch after a write in both modes:

```ts
// src/features/platform/notifications/hooks/index.ts
export const useNotifications = (filter: NotificationFilter) => {
  const user = useCurrentUser();
  return useQuery(
    `notifications:${user.id}:${filter}`,
    () => listNotifications({ unread: filter === 'unread' }),
    subscribeToNotifications,
  );
};
```

If your API file exported `subscribeToX = dataChanges.subscribe`, change it to the `USE_MOCKS ? ... : backendChanges.subscribe` form from Step 4.

### Step 6: Handle errors by code

Branch on `error.code`, never on the message text. Show the `requestId` so the backend team can trace the problem.

```ts
import { ApiError } from '@/shared/api';

try {
  await inviteMember(input);
} catch (error) {
  if (error instanceof ApiError && error.code === 'CONFLICT') {
    setFieldError('email', 'This email already has an account.');
  } else if (error instanceof ApiError) {
    setFormError(`${error.message} (ref ${error.requestId ?? 'n/a'})`);
  } else {
    throw error;
  }
}
```

Common codes: `AUTHENTICATION_REQUIRED`, `SESSION_EXPIRED` (send to sign-in), `FORBIDDEN`, `CSRF_VALIDATION_FAILED`, `BAD_REQUEST` (field errors in `details`), `RATE_LIMITED`, `SERVICE_UNAVAILABLE`.

### Step 7: Test

1. **Mock mode** (`VITE_ENABLE_MOCKS=true`): the screen still works exactly as before.
2. **Real mode** (`VITE_ENABLE_MOCKS=false`): sign in, open the screen and watch DevTools → Network:
   - Request URL is `/api/v1/...` and returns 200/204.
   - Writes carry `X-CSRF-Token`; institution operations carry `X-Institution-Id`.
   - Responses look like `{ success: true, data: ... }`.
3. Run `npm run typecheck` and `npm run lint`.

### Step 8: Open the PR

- Branch from `dev`, e.g. `feat/api-integration-<feature>`.
- One feature per PR.
- In the description, list the endpoints you integrated and any endpoint you found missing.

---

## 4. Checklist

- [ ] Every endpoint found in Swagger (missing ones reported to the backend team)
- [ ] Paths added to `ENDPOINTS`
- [ ] Types match the Swagger response schema
- [ ] Each API function: mock branch kept, real branch uses `gale()`
- [ ] `institutionId` passed where Swagger lists `x-institution-id`
- [ ] `idempotent: true` where Swagger lists `idempotency-key`
- [ ] `backendChanges.notify()` after every write
- [ ] Function names and return types unchanged (screens untouched)
- [ ] Errors handled by `error.code`
- [ ] Works with mocks on **and** off
- [ ] `npm run typecheck` and `npm run lint` pass

---

## 5. Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| `401 AUTHENTICATION_REQUIRED` | No session. Sign in first (`POST /auth/login`). |
| `403 CSRF_VALIDATION_FAILED` on sign-in | The backend does not allow this origin. Ask the backend team to allow `http://localhost:5173`. |
| `403 CSRF_VALIDATION_FAILED` on a write | No CSRF cookie found. Check DevTools → Application → Cookies for a cookie with "csrf" in its name. |
| `400` about `x-institution-id` | The operation needs `institutionId`. Pass `await resolveInstitutionId()`. |
| Wrong institution's data | The tab remembers its institution in `sessionStorage` (`rts.institution.id`). Clear it, or call `setInstitutionId()` when the user switches workspace. |
| `NETWORK_ERROR` / `TIMEOUT` | The Render backend is waking up. Wait and retry. |
| List does not refresh after a write | Missing `backendChanges.notify()`, or the hook does not pass `subscribeToX`. |
| HTML instead of JSON | The path is missing `/api/v1`, or the dev server was not restarted after changing `.env.local`. |

---

## 6. When your backend is not ready yet

If Swagger has no endpoints for your feature (research lifecycle and examination, as of December 2026):

- Stay on mocks. Keep your API file's functions as the single place data comes from.
- Write down the contract your mock API assumes (paths, request and response shapes) and send it to the backend team.
- Re-check Swagger when they ship, then follow this guide.
