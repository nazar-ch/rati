# DATA-04 — order

## Boundaries

- No API changes ride along; this is packaging only.
- Whatever the outcome, `SourceSymbol` identity across entries must survive (the rolldown shared-chunk note in vite.config.ts — a second package must import rati's runtime, not duplicate it).
