---
area: render-path hot spots: mandala/{channel,resolver,mandala}, scope/source snapshot discipline, router store notifications, Link active-state, scrollRestoration; per-entry bundle cost
needs: — (best after scope-and-island lands; REV-03's size measurement precedes the size half if both run)
status: draft
---

# REV-06 — performance

## Problem

rati's pitch includes "components receive clean, fully-resolved props" — that promise is hollow if the machinery re-renders subtrees on every unrelated tick. The uSES architecture makes snapshot identity discipline load-bearing (an unstable `getSnapshot` is a re-render storm or an infinite loop), and nobody has profiled the framework as a whole or measured what each entry costs a consumer's bundle.
