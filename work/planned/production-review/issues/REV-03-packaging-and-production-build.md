---
area: packages/rati/package.json (exports map, files, peers, sideEffects), the vite lib build + tsgo emit, minified consumer builds, examples as build evidence
needs: — (suggested first lens: it gates trusting production builds elsewhere)
status: draft
---

# REV-03 — packaging & production build

## Problem

Nobody has audited what `yarn npm publish` would actually ship or how rati behaves after a consumer's *minified production* build — and one defect there is already known: the gallery's `/counter` renders blank in any production build because `is.class` (`util/utils.ts:75`) detects classes via `Function.prototype.toString().startsWith('class ')` and minifiers rewrite `class CounterStore {…}` into forms that defeat it, so the class load is called without `new`. A whole class of hazards lives at this altitude: things invisible in dev (`rati-dev` serves source) and in rati's own tests, visible only in a stranger's bundler.
