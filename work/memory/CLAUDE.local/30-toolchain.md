## Toolchain

Type-checking is **tsc**, and lint/format config lives in the root `vite.config.ts` `lint`/`fmt` blocks. The toolchain's detail (e.g. the pinned versions, the `.d.ts` emit, the lint deviations) is docs/internals.md §Toolchain.

```bash
vp run rati#build           # vite lib bundle + tsc emits dist/*.d.ts
verify.ts typecheck         # tsc -b over every tsconfig.json the working tree holds, *.test-d.ts files included
verify.ts test <file|dir>   # Vitest over the test files there that the branch's changes reach
verify.ts lint -- <path>    # the type-aware lint over these paths
verify.ts at pr             # the gate before a pull request
```

<!--r-->

**Never run `dprint fmt` yourself.** Reflow Markdown with `kit.ts fmt-markdown <file.md…>`, the mangle scan's own `--fmt` mode.

evidence: a bare reflow bypasses the mangle scan, and dprint cannot see its own damage (kit◊FND-47). The bare `dprint-mangle-scan.ts` left `PATH` with kit◊KC-14, and `kit.ts fmt-markdown` runs it from `PATH` (kit◊STR-28).

<!--/r-->

`**/*.md` is excluded from the `fmt` block: oxfmt corrupts snake_case next to emphasis, so dprint owns Markdown here as it does family-wide.
