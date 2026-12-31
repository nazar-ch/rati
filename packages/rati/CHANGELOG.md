# Changelog

What breaks and what it maps to, per release, because rati is pre-1.0, every bump can break a consumer, and a consumer moving its pinned URL reads this first. Removals are listed with their replacements; additions only when a consumer needs to act. Started at 0.6.3 (FND-05); earlier releases are not reconstructed. This file holds the three newest releases, and an older release's section is `docs/changelog/<version>.md` beside it.

**Write the entry when you make the change, not when you release it** — in the `## Unreleased` section below, in the same commit as the behavior. Releasing then only retitles that section (the step is in docs/RELEASING.md); it is never the moment the notes get *written*. 0.7.0 is why: the release-time step was the whole convention, the first release after it shipped with no entry at all, and the consumer that adopted it read `git log v0.6.3..v0.7.0` instead. An empty `## Unreleased` at release time is a real answer — it means nothing consumer-visible changed, and the entry says so in one line.

## Unreleased

## 0.7.2-beta.3 — 2026-12-31

Changed:

- **The `mobx` peer admits MobX 7: `^6.15.0 || ^7.0.0`.** One build runs on both majors with the same types and behavior, so nothing changes in how an app uses rati, whether the app stays on 6 or moves to 7.

## 0.7.2-beta.2 — 2026-10-31

Fixed:

- **`rati/data`'s imperative entry points read without a MobX warning** under an app's `observableRequiresReaction`. `query`'s `prime()`, `keyed`'s `get`, a field's `validate()`, a form's `submit` and `pagedCollection`'s `loadMore()` and `refresh()` each read their own observable state before acting, and called from an event handler, an effect or a scope load — where they are called — every one of those reads logged `[mobx] Observable '…' being read outside a reactive context`. Nothing to migrate.

## 0.7.1 — 2026-08-09

Fixed:

- **Published `.d.ts` re-exports resolve under `moduleResolution: nodenext`** (kit◊KC-42). Every relative specifier in the emitted declarations was extensionless (`export … from './requestHandler'`), which `nodenext` cannot resolve. `skipLibCheck` hid the failure rather than reporting it, so a consumer on that resolution type-checked the whole `rati/server` surface against `any` — no errors, no completions, no protection. The declarations carry explicit `.js` specifiers now. Nothing to migrate, but expect this bump to *surface* type errors the `any` was masking; they were always there.
