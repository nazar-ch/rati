---
area: every subscribe/attach/listener/timer/cache across packages/rati/src (excluding data/): mandala buckets + channels, Source attach/detach, router + history + scrollRestoration, stores, vite plugin (HMR), server handles
needs: — (best after scope-and-island lands — SI adds timers and kept buckets to audit)
status: draft
---

# REV-04 — lifecycle, teardown & leaks

## Problem

Long-lived apps and dev sessions (HMR) accumulate whatever rati forgets to release. The router already paid this bill once (RF-01: `createBrowserHistory`'s popstate listener outlived every consumer; found by review, not by symptom — leaks have no behavioral shadow until they do). Nobody has walked the whole tree with that lens: every resource acquired, who releases it, and what proves it.
