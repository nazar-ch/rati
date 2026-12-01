## Toolchain

Type-checking is **tsc**, and lint/format config lives in the root `vite.config.ts` `lint`/`fmt` blocks. The toolchain's detail (e.g. the pinned versions, the `.d.ts` emit, the lint deviations) is docs/current/internals.md §Toolchain.

```bash
vp run rati#build           # vite lib bundle + tsc emits dist/*.d.ts
verify.ts typecheck         # tsc -b over every program tsconfig.programs.json names
verify.ts test <file|dir>   # Vitest (runtime + *.test-d.ts type tests via the tsc checker)
verify.ts lint -- <path>    # the type-aware lint over these paths
verify.ts                   # the gate
```

<!--r-->

**Never run `dprint fmt` yourself.** Reflow Markdown with `$JNANA_KIT_HOME/tools/checks/dprint-mangle-scan/dprint-mangle-scan.ts --fmt <file.md…>`, which the gate's failure names as an absolute path.

evidence: a bare reflow bypasses the mangle scan, and dprint cannot see its own damage (kit◊FND-47). The bare `dprint-mangle-scan.ts` left `PATH` with kit◊KC-14, which is why the invocation is spelled out.

<!--/r-->

`**/*.md` is excluded from the `fmt` block: oxfmt corrupts snake_case next to emphasis, so dprint owns Markdown here as it does family-wide.
