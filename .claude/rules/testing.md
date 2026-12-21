---
paths:
  - "src/**/*.test.{ts,tsx}"
  - "src/test/**/*"
  - "vitest.config.ts"
---

# Testing rules

## Stack and layout

- Vitest (jsdom) + React Testing Library + `user-event` + MSW; config in `vitest.config.ts`, global setup in `src/test/setup.ts`.
- Put a test next to the file it tests as `<file>.test.ts(x)`; shared helpers live in `src/test/` (`renderWithProviders`, `msw/`, `factories/`).
- Import test APIs explicitly from `vitest` (`describe`, `it`, `expect`, `vi`); globals are disabled.

```text
src/redux/slices/cartSlice.ts
src/redux/slices/cartSlice.test.ts        ← unit test beside the code
src/modules/auth/pages/LoginPage/LoginPage.test.tsx
src/test/msw/handlers/authHandlers.ts     ← one handler file per src/redux/apis/*Api.ts
src/test/factories/buildProduct.ts        ← build<Entity>(overrides) test data
```

## Writing tests

- Name tests as behaviour sentences: `describe("LoginPage")` → `it("returns to the page in returnUrl after signing in")`.
- Render pages and components with `renderWithProviders` and query by role, label, or visible English text, never by CSS class or test id unless nothing else works.
- Mock HTTP with MSW only (`server.use(http.post(apiUrl("/auth/login"), ...))`); never mock RTK Query hooks, slices, or `axios`.
- Replace components that load third-party scripts or SDKs (Google/Facebook sign-in) with `vi.mock` stubs.
- Assert what the user sees or what persists (rendered text, navigation, store state, `localStorage`), not component internals.
- Use `vi.useFakeTimers()` for debounces and timeouts instead of real waits; restore with `vi.useRealTimers()`.
- Silence an expected `console.error` with `vi.spyOn(console, "error").mockImplementation(() => { })` inside that test only.

```typescript
const { user, store } = renderWithProviders(<LoginPage />, { route: "/login", path: "/login" });
await user.type(screen.getByLabelText(/email or username/i), "jane.doe");
await user.click(screen.getByRole("button", { name: "Sign In" }));
expect(await screen.findByRole("heading", { name: "Home page" })).toBeInTheDocument();
```

## Known bugs

- Document a confirmed production bug with `it.fails` plus a `// KNOWN BUG:` comment naming the file and cause; switch it back to `it` when the bug is fixed.

## Boundaries

- ✅ Always do:
  - Add a handler file in `src/test/msw/handlers/` for every new API file and spread it into `handlers/index.ts`.
  - Keep `npm run test:run`, `npm run tsc`, and `npm run lint` passing.
- 🚫 Never do:
  - Skip, delete, or weaken an existing test, or mark a new failure as `it.fails`, to get a green run.
  - Call a real backend or third-party service from a unit or component test.
  - Use snapshot tests for whole pages.
