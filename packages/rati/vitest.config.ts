import { defineKitConfig } from '@jnana-app/kit/vitest';

// The framework package's suite, aggregated by the root vitest.config.ts. A leaf goes through the
// kit's definer: the worker `execArgv` it enforces never reaches a project from an aggregator.
export default defineKitConfig({
    test: {
        // `name` is what makes this a PROJECT rather than a config nothing can aggregate, and
        // the kit's check-vitest-configs step requires every tracked config to declare either
        // this or `projects`.
        name: 'rati',
        environmentOptions: {
            jsdom: {
                // Without this, jsdom starts at about:blank and rejects any
                // history.pushState/replaceState as cross-origin.
                url: 'http://localhost/',
            },
        },
        include: ['src/__tests__/**/*.test.{ts,tsx}'],
        setupFiles: ['./vitest.setup.ts'],
        // Never `typecheck.enabled`: vitest prints an unmarked notice at each start under it, and the
        // gate's `typecheck` step compiles every `*.test-d.ts` with the rest of the test tree.
    },
});
