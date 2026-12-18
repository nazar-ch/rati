---
area: rati's React contract: peer range vs reality, StrictMode semantics, concurrent rendering, Suspense usage (`use()`, prerender), react-dom/static + hydrateRoot assumptions, RSC-world importability
needs: — (best after scope-and-island lands — SI-03/06 deepen the Suspense surface)
status: draft
---

# REV-07 — React compatibility & rendering modes

## Problem

rati leans on specific React machinery: `useSyncExternalStore`, `use()` suspension, `react-dom/static` `prerender`, hydration's boundary-abandonment retry (the SSR-error baseline *depends* on it). Each is version- and mode-sensitive. The peer range should be a tested claim, not an aspiration — and the semantics under modes rati doesn't itself run (a consumer's `<StrictMode>`, transitions, `Activity`/offscreen if in range) should be known, stated, and pinned.
