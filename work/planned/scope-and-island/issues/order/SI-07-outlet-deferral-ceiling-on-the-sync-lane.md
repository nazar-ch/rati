# SI-07 — order

## Scope

1. The outlet commits the current route directly once the deferred route has lagged it past a ceiling, so the target's own loading slot, or the outlet's `Loading`, shows. The ceiling is one exported constant with its why beside it.
2. The ceiling's commit must not go through React's scheduler: a timer that sets React state schedules a default-lane render, which is exactly what a dead scheduler never runs. The lag is measured and the commit forced through a `useSyncExternalStore` subscription or an equivalent sync-lane path, so it works when only sync renders do.
3. Once the deferred route catches up, the outlet returns to deferring, so the fast-load case keeps its no-flash behavior.
4. The router suspense suite pins: a target that stays suspended past the ceiling shows `Loading`; a target that resolves inside the ceiling never flashes it; the forced commit happens with the scheduler's `MessageChannel` stubbed to deliver nothing.

## Boundaries

- No change to islands, scopes or the mandala; the ceiling lives in the outlet.
- No new dependency; the sync-lane path uses React's own primitives.

## Verify

- `packages/rati/src/__tests__/router/routerSuspense.dom.test.tsx` carries Scope 4's three new cases.
- Kill step: remove the forced commit and confirm the past-the-ceiling case goes red.
- A release with the change, so jnana can bump its pin.

## Where

- The rati checkout, `~/rati` on a guest; jnana consumes the release through its `rati` pin.
