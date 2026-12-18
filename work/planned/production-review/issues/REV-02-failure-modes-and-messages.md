---
area: every `throw` / `console.warn` / `console.error` / silent-catch in packages/rati/src (excluding data/), dev-vs-prod behavior divergence
needs: — (best after scope-and-island + testing-and-dx land)
status: draft
---

# REV-02 — failure modes & messages

## Problem

For a framework, errors are API: the difference between a usable tool and a frustrating one is what happens on the *wrong* path. rati has a good local tradition (the RF-01/RF-08 "framework-shaped error" precedent: name the API, name the input, name the fix) but no whole-tree audit that every failure mode meets it — and at least one known class where dev and prod *disagree* on an error (the malformed-escape URL: 404 in production, 500 in dev, found during RF-01 and left in `vite/` unfixed).
