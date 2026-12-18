# improvement-review — multi-direction improvement proposals

Four generative review directions over rati, each run as its own session — maintainer-launched, deliberately not orchestrated: where the framework should go next, what adopters will miss, what its own model uniquely enables, and what fresh eyes would change. The output is proposals, not code — new or extended records under work/research/. This is the counterpart of the production-review effort: that one makes the existing surface sound, this one asks what surface is missing.

Out of scope for every direction: `packages/rati/src/data/`, whose roadmap is the data-package effort's; documentation and website work, which are separate efforts; and anything already decided against — the research tree's rejected options stay rejected unless a session brings genuinely new evidence, and then the output is a "reopen?" note rather than a re-proposal.

## Orchestration notes

- **Every session starts by reading the existing design space** and may only propose net-new or materially sharpened directions. A proposal duplicating a recorded direction is the session failing its first instruction, and citing the record it *extends* is how a session proves it read them. The inventory, verified at cut:
  - work/research/ whole — especially router-extensions.md (composition, layout scope, guards, typed search params, navigation status and blocking: a large claimed space, and `packages/rati/src/router/group.tsx` exists, so check what has landed since), ssg-and-rsc.md, and the executed scope-and-island-directions.md and dx-and-tooling.md.
  - work/research/undecided/ and work/research/postponed/ — weighed or deferred, so a proposal touching one must engage with the recorded reasoning rather than restate it.
  - work/archive/directions-2026-07/ — the July review's shipped record, including naming.md (the vocabulary rules any proposal must respect: plain English, no coined terms) and data-package.md (the boundary with the excluded layer).
- **The proposal format**: a self-contained section, or a new file, under work/research/ in that tree's house style — the problem, the sketch, precedents in the field, the cost or risk, and the concrete need that would trigger it. The tree's wait-for-need discipline applies to new proposals too: a session recommends, the maintainer decides what graduates to planned.
- **Grounded generativity**: a claim about what the field does — a competitor's behavior, a library's API — is checked against current sources at session time rather than recalled, and a proposal's "X can't do this" or "users of Y expect this" line is cited.
- **Each session ranks its own output**, ending with a top-3 ("if the maintainer reads only three proposals, these"), so four sessions' breadth stays digestible.
- **A session's summary note lands in its own record**, with its top-3; a bug found mid-exploration files to the production-review lens that owns it.
- **A session touches work/research/ and its own record only** — no `packages/rati/src/` changes and no docs/ changes, because a proposal is not yet behavior.
- **Grading**: strongest available model, high effort. Breadth of association and judgment about what to leave unproposed are both the work.
