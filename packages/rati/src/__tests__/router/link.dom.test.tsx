import { describe, test, expect, beforeEach, afterEach, vi } from 'vite-plus/test';

import { type FC } from 'react';

import { act, render, fireEvent, cleanup } from '@testing-library/react';

import { Link } from '#rati/router/Link.js';
import { route } from '#rati/router/route.js';
import { RouterProvider } from '#rati/router/RouterProvider.js';
import { RouterStore } from '#rati/router/store.js';

/**
 * `<Link>` navigates to the URL the ANCHOR resolved, and decides active state against the
 * same resolution.
 */

const NoopComponent: FC = () => null;

const routes = [
    route('/', 'home', NoopComponent),
    route('/a', 'a', NoopComponent),
    route('/a/', 'a-slash', NoopComponent),
    route('/a/b/c', 'abc', NoopComponent),
    route('/x', 'x', NoopComponent),
] as const;

beforeEach(() => {
    window.history.replaceState(null, '', 'http://localhost/');
});

afterEach(() => {
    cleanup();
});

/** Render a `<Link href>` with the browser sitting at `at`, and hand back the anchor. */
function renderLinkAt(at: string, href: string, props: { prefetch?: boolean } = {}) {
    window.history.replaceState(null, '', at);
    const router = new RouterStore(routes);
    const utils = render(
        <RouterProvider router={router}>
            <Link href={href} {...props}>
                go
            </Link>
        </RouterProvider>,
    );
    return { router, anchor: utils.container.querySelector('a')!, ...utils };
}

describe('<Link> navigates to the anchor-resolved URL', () => {
    test.each([
        // at              href            pushed
        ['/a/b/c', '..', '/a/'],
        ['/a/b/c', 'sub', '/a/b/sub'],
        ['/a/b/c', '/x', '/x'],
        ['/a/b/c', 'http://localhost/x', '/x'],
        ['/a/b/c', '?q=1', '/a/b/c?q=1'],
        ['/a/b/c', '#h', '/a/b/c#h'],
    ])('at %s, href=%s pushes %s', (at, href, expected) => {
        const { router, anchor } = renderLinkAt(at, href);
        const navigate = vi.spyOn(router, 'navigate');

        act(() => {
            fireEvent.click(anchor);
        });

        // The pushed path is what the DOM resolved — byte-identical to where the
        // unintercepted click would have gone.
        expect(navigate).toHaveBeenCalledWith(expected);
        router.dispose();
    });

    test('a cross-origin href is left to the browser, not pushed', () => {
        const { router, anchor } = renderLinkAt('/a/b/c', 'https://example.com/x');
        const navigate = vi.spyOn(router, 'navigate');
        // The case takes the browser's place: jsdom follows no link and prints that it doesn't.
        const followed = vi.fn((event: Event) => {
            const left = !event.defaultPrevented;
            event.preventDefault();
            return left;
        });
        window.addEventListener('click', followed, { once: true });

        act(() => {
            fireEvent.click(anchor);
        });

        expect(navigate).not.toHaveBeenCalled();
        expect(followed).toHaveReturnedWith(true);
        router.dispose();
    });

    test('prefetch reads the same resolution as the click', () => {
        const { router, anchor } = renderLinkAt('/a/b/c', '..', { prefetch: true });
        const preloadRoute = vi.spyOn(router, 'preloadRoute');

        act(() => {
            fireEvent.mouseEnter(anchor);
        });

        // Not '..' — otherwise a relative link prefetches whatever route '..' happens to
        // match and the click then goes somewhere else.
        expect(preloadRoute).toHaveBeenCalledWith('/a/');
        router.dispose();
    });
});

describe('<Link> active state resolves before comparing', () => {
    test.each([
        // at              href       active
        ['/a/b/c', 'c', true],
        ['/a/b/c', '/a/b/c', true],
        // An empty href is the current document (the parser returns the base), so it is
        // active: resolution decides, not the raw string.
        ['/a/b/c', '', true],
        ['/a/b/c', '..', false],
        ['/a/b/c', 'sub', false],
        ['/a/b/c', '/x', false],
        ['/a/b/c', 'https://example.com/a/b/c', false],
    ])('at %s, href=%s → active=%s', (at, href, expected) => {
        const { router, anchor } = renderLinkAt(at, href);
        expect(anchor.getAttribute('aria-current')).toBe(expected ? 'page' : null);
        router.dispose();
    });
});
