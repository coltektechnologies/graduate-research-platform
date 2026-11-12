# Gale Research and Thesis Tracker (RTS) — Frontend

React 19 · TypeScript 5.9 · Vite · Tailwind CSS v4 · React Router 7 · Lucide React · React Icons · ESLint 9

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run lint       # ESLint
npm run lint:fix   # ESLint with auto-fix
npm run typecheck  # tsc only
```

Copy `.env.example` to `.env` to override API/base settings.

## Linting

`eslint.config.js` (flat config) runs type-aware `typescript-eslint`, `react-hooks`, `react-refresh` and `jsx-a11y`.
It also enforces two project rules:

- icon libraries (`lucide-react`, `react-icons`) may only be imported inside `src/shared/components/icons/`;
- use the `@/` alias instead of deep relative imports (`../../`).

Component files export components only (Fast Refresh) — put constants in a sibling `variants.ts` / `config.ts`.
VS Code users: install the recommended extensions; ESLint fixes run on save via `.vscode/settings.json`.

> TypeScript is pinned to 5.9 because `typescript-eslint` does not yet support TypeScript 7.

## Routes

| Path | What |
|---|---|
| `/` | Landing page (platform under development) |
| `/design-system` | Living component reference (Figma "Core Review") — check light/dark parity here |
| `/dashboard`, `/cases`, `/reviews`, … | Module placeholders rendered inside the raw app shell |

## Where things live

| Need | Location |
|---|---|
| Colours, type, spacing, radii, shadows, layout sizes | `src/shared/styles/global.css` (brand hex values exist **only** here) |
| Component variants / sizes | `src/shared/components/ui/variants.ts` |
| Shared UI kit | `src/shared/components/ui` → `import { Button } from '@/shared/components/ui'` |
| Icons | `src/shared/components/icons` → `<Icon name="dashboard" />` |
| Route paths | `src/app/router/paths.ts` (`PATHS`) |
| Route groups | `src/app/router/routes/{platform,lifecycle,examination}.routes.ts` |
| Sidebar items, labels, icons | `src/app/layouts/navigation.ts` |
| App shell (raw layout) | `src/app/layouts/AppShell.tsx` |
| Product naming, env, storage keys | `src/shared/config/app.ts` |
| API client / middleware / endpoints | `src/shared/api` (scaffold only — no live integration) |

## Team rules

1. **No raw colours or fonts.** Use token utilities (`bg-surface`, `text-fg-muted`, `border-border`, `text-page-title`, `rounded-md`, `h-control`) or `var(--rts-*)` in CSS. Missing a token? Add it to `global.css`.
2. **No hard-coded URLs.** Use `PATHS` / `buildPath()`.
3. **No direct icon imports.** Add the icon to the registry, then use `<Icon name=… />`.
4. Feature code stays in its feature folder and is exposed through that folder's `index.ts`.
5. Pages are default exports in `src/app/pages/<domain>/`, registered with `lazyPage()`.

## Adding a real page

```ts
// src/app/router/routes/lifecycle.routes.ts
export const lifecycleRoutes: RouteObject[] = [
  {
    path: PATHS.lifecycle.students,
    lazy: lazyPage(() => import('@/app/pages/lifecycle/StudentsPage')),
    handle: { title: 'Students', domain: 'lifecycle' },
  },
  ...toModuleRoutes(navItemsForDomain('lifecycle'), [PATHS.lifecycle.students]), // skip the one now built
];
```

## Theming

`<html data-theme="light|dark">` is set by `ThemeProvider` (persists to localStorage, follows the OS when set to "system"). Components never branch on theme — tokens switch automatically. Use `useTheme()` to read or change it.

## Breakpoints

Mobile reference 390 · Tablet 768 (`md`) · Shell sidebar 1024 (`lg`) · Desktop canonical 1440 (`desktop`).
Below `lg` the sidebar becomes a drawer; below `md` primary destinations move to a bottom nav and tables collapse to cards.
