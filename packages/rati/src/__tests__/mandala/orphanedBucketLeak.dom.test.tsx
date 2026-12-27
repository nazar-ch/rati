import { describe, test, expect, afterEach } from 'vite-plus/test';

import { render, screen, cleanup, act } from '@testing-library/react';

import { takeReactReports } from '#rati/__tests__/react-console/takeReactReports.js';
import { island } from '#rati/island/island.js';
import { scope, input } from '#rati/scope/scope.js';
import { controllableSource, flush } from '#rati/testing/index.js';

takeReactReports('caught error');

/*
    @kit long: 2
    A source must not leak when an inner-tree teardown is followed by a new generation. A Step's
    detach keeps entries its LIVE bucket holds, deferring to the mandala's sweep, so a Step torn
    down with its bucket current — a source erroring, or a mid-tree source dropping to pending
    (S8) — leaves its sources attached. A following generation replaces the bucket array, so the
    mandala queues each replaced array and sweeps it from the `treeCommitted` effect.
*/

afterEach(cleanup);

describe('teardown followed by a new generation releases its sources', () => {
    test('a source attached before an error detaches once the tree is replaced', async () => {
        const live = controllableSource<string>();
        const testScope = scope({ n: input<string>() }).load({ feed: () => live });
        const Island = island({
            scope: testScope,
            component: ({ feed }: { feed: string }) => <span>feed {feed}</span>,
            loading: () => <div>loading...</div>,
            error: ({ error }) => <div>error {error.code}</div>,
        });

        const view = await act(async () => render(<Island n="a" />));
        expect(live.attached).toBe(true);

        // The source errors: the boundary swaps the subtree for the error slot. The Step's
        // cleanup keeps the entry (its bucket is still live) and defers to the sweep.
        await act(async () => {
            live.setError('failed');
        });
        expect(screen.getByText('error failed')).toBeTruthy();

        // A new generation: `cacheRef` becomes a fresh bucket array, so the old one — still
        // holding the attached source — must be swept as it is replaced.
        view.rerender(<Island n="b" />);
        await flush();
        view.unmount();

        expect(
            live.attached,
            `live leaked: ${live.attachCount} attach / ${live.detachCount} detach`,
        ).toBe(false);
    });

    test('a source under a pending mid-tree source detaches once the tree is replaced', async () => {
        const top = controllableSource<string>();
        const deep = controllableSource<string>();
        const testScope = scope({ n: input<string>() })
            .load({ a: () => top })
            .load({ b: () => deep });
        const Island = island({
            scope: testScope,
            component: ({ b }: { b: string }) => <span>b {b}</span>,
            loading: () => <div>loading...</div>,
        });

        const view = await act(async () => render(<Island n="a" />));
        await act(async () => {
            top.setReady('up');
        });
        await act(async () => {
            deep.setReady('down');
        });
        expect(screen.getByText('b down')).toBeTruthy();
        expect(deep.attached).toBe(true);

        // S8: the mid-tree source drops to pending, so the level below unmounts for real.
        // Its cleanup keeps `deep` attached — the bucket is still live.
        await act(async () => {
            top.setPending();
        });
        expect(screen.getByText('loading...')).toBeTruthy();

        // A new generation replaces that bucket, `deep` included. No error involved.
        view.rerender(<Island n="b" />);
        await flush();
        view.unmount();

        expect(
            deep.attached,
            `deep leaked: ${deep.attachCount} attach / ${deep.detachCount} detach`,
        ).toBe(false);
    });
});
