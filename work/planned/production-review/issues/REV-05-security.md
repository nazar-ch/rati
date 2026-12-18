---
area: the trust boundaries: ssr/{payload,html,renderApp,headTags}, mandala/hydration, server/{requestHandler,node} (static files, headers, redirects), router URL/param handling, vite plugin dev server
needs: —
status: draft
---

# REV-05 — security

## Problem

rati now ships a server. Every place attacker-influenced bytes (the request URL, params, load results, error messages) meet HTML, headers, or the filesystem is a boundary someone will eventually probe. Pieces have been hardened point-wise (payload escaping per CORE-1; the `//host` open-redirect closed in the RF-07 post-close round — found once, so the class is live); no session has walked all the boundaries as its whole job.
