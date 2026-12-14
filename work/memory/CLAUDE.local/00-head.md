# rati

rati is a small, custom TypeScript frontend framework for **React**, built and evolved alongside Jnana to serve its needs — prioritizing simplicity, end-to-end type safety, and developer experience. Jnana consumes rati's source directly (via the `rati-dev` export condition) and drives its design.

Yarn-workspaces monorepo: `packages/rati` (the published `rati` package) plus `examples/{demo,ssr}` (dev/test apps). Workspace names: `rati`, `demo`, `ssr-demo`.

This is the whole of what a session in this checkout is handed before it opens anything. Everything else is read on demand: the memory topics at the end, the as-built docs under docs/, and the effort and finding records under work/planned/ and work/backlog/.

## Canonical docs — read these first

The as-built docs and the stations, and the source of truth for what each covers.

- docs/public/ — the **guide** + **reference** of the public API (e.g. its mental model, app setup, routing, SSR), rendered by the website.
- docs/internals.md — contributor internals (e.g. source layout, the `mandala` engine, SSR dehydration, testing, toolchain).
- work/research/ — design research (e.g. deferred features, design directions).
- work/planned/ — committed efforts: an effort `plan.md` (e.g. its framing paragraph, its sequence) and one work-item record per item under `issues/<ID>-<slug>.md`.
- docs/RELEASING.md — the release process.
- work/planned/website/website-plan.md — the public site.
- New public surface documents in docs/public/ and nowhere else — that tree is what the website renders.

## Mental model

A **scope** declares *which data go where* (inputs via `input<T>()`, then `.load({…})` levels resolved as a visible waterfall). An **island** mounts a scope — pairs it with a component plus loading/error slots, resolves the data, and provides the resolved props to its subtree. A **route** is an island bound to a URL. Components receive clean, fully-resolved props — no loading-state juggling.

```
scope({ inputs }).load({ data }).provide(factory?)   →  a Scope (a plain value)
island({ scope, component, loading, error })         →  a component
route(path, name, component, { scope, … })           →  the same, on a URL
useScope(scope)                                       →  read what it provides, below
```

Design intent (the "why"): the author dislikes hook-style data loading (react-query/SWR) that makes components manage loading states and re-declare types. rati resolves declarative typed specs into fully-loaded props, with types inferred end-to-end from backend types. Resolution is all-or-nothing — a half-resolved bag is incoherent.

<!--r-->

Naming is deliberately plain English: the public surface reuses words React developers already know. The engine name `mandala` stays internal, so callers only ever see `island`/`route`.

evidence: ⭑DEV-1, approved 2026-10-16, dropped the ban on a coined term.

<!--/r-->
