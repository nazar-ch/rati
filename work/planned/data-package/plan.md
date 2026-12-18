# data-package — the rati/data remains

The 2026-07-18 session shipped the design record's v1 in rati (work/archive/directions-2026-07/data-package.md): the legacy `data/` layer and its Babel decorator toolchain removed, and the `rati/data` entry landed with all five primitives — `query`, `collection`, `pagedCollection`, `mutation`, `form`/`field` plus the validator kit — over the shared `itemMap` reconciler. `source()` bridges through `instanceSource`, the suite sits under `packages/rati/src/__tests__/data/`, and docs/public/reference.md gained a `rati/data` section beside the internals one.

This effort carries what that session deliberately left: the API gaps the consumer migrations exposed, the second round the wave-two migrations cut, and the extraction decision that closes it.

## Orchestration notes

- docs/public/reference.md and docs/internals.md stay in sync with the shipped surface, in the item's own commits: this repo declares no spec, so those two are what the standard footer's "update the touched spec" names here.
- An open question the design record recorded is answered by whichever item touches its area first, and DATA-04 is the backstop for the rest.
