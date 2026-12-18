---
area: packages/rati/src/main.ts + every entry barrel (mobx, data*, ssr, server, vite, debug, testing), the built dist/*.d.ts, docs/public/reference.md as the claimed contract
needs: — (best after scope-and-island + testing-and-dx land)
status: draft
---

# REV-01 — public API surface & types

## Problem

The published surface is what strangers program against and what semver binds. Nobody has audited it as a whole: what `main.ts` and the entries actually export versus what reference.md claims, what leaked that shouldn't have, whether names/options/ordering are coherent across the API, and what the built `.d.ts` files really present (tsgo emits them; nobody reads them).
