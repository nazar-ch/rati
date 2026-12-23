import { describe, test, expect } from 'vite-plus/test';

import { loadModule } from '@jnana-app/kit/lib/load-module';
import type { Manifest } from 'vite-plus';

import type { RenderAssets } from '#rati/ssr/renderApp.js';
import { buildAssets, devAssets } from '#rati/vite/assets.js';

/*
    The generated `virtual:rati/assets`, read back by running it. The module is code the
    server bundle inlines, so what matters is the values a server entry ends up handing
    to `renderApp` — not the source that carries them.
*/

async function evaluate(code: string): Promise<Required<RenderAssets>> {
    const url = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
    return (await loadModule(new URL(url))) as Required<RenderAssets>;
}

const ENTRY = {
    id: 'src/entry-client.tsx',
    file: 'assets/entry-client-aaa.js',
    css: 'assets/entry-client-sss.css',
};
const SETTINGS = {
    id: 'src/pages/Settings.tsx',
    file: 'assets/Settings-bbb.js',
    css: 'assets/Settings-ccc.css',
};
const SHARED = {
    id: '_shared-zzz.js',
    file: 'assets/shared-zzz.js',
    css: 'assets/shared-ddd.css',
};
const ROUTE_ONLY = {
    id: '_route-only-yyy.js',
    file: 'assets/route-only-yyy.js',
    css: 'assets/route-only-eee.css',
};

/*
    An entry with CSS, and one route split out with CSS of its own. The route imports
    two chunks: one it shares with the entry, one only it has — the shape that decides
    what a preload repeats.
*/
const MANIFEST: Manifest = {
    [ENTRY.id]: {
        file: ENTRY.file,
        src: ENTRY.id,
        isEntry: true,
        css: [ENTRY.css],
        imports: [SHARED.id],
        dynamicImports: [SETTINGS.id],
    },
    [SETTINGS.id]: {
        file: SETTINGS.file,
        src: SETTINGS.id,
        isDynamicEntry: true,
        css: [SETTINGS.css],
        imports: [SHARED.id, ROUTE_ONLY.id],
    },
    [SHARED.id]: {
        file: SHARED.file,
        css: [SHARED.css],
    },
    [ROUTE_ONLY.id]: {
        file: ROUTE_ONLY.file,
        css: [ROUTE_ONLY.css],
    },
};

describe('dev', () => {
    test('names the source client entry and nothing else', async () => {
        // Vite serves the entry and its CSS through the module graph, so a hash or a
        // stylesheet link here would be a lie.
        const sourceEntry = `/${ENTRY.id}`;
        const assets = await evaluate(devAssets(sourceEntry));

        expect(assets.bootstrapModules).toEqual([sourceEntry]);
        expect(assets.styleTags).toBe('');
        expect(assets.preloadTagsFor(SETTINGS.id)).toBe('');
    });
});

describe('build', () => {
    test('names the hashed entry and links its CSS', async () => {
        const assets = await evaluate(buildAssets(MANIFEST, ENTRY.id, '/'));

        expect(assets.bootstrapModules).toEqual([`/${ENTRY.file}`]);
        expect(assets.styleTags).toContain(`<link rel="stylesheet" href="/${ENTRY.css}">`);
    });

    test("links the CSS of the entry's imports too", async () => {
        // A stylesheet the entry pulls in through a shared chunk is as much the page's
        // as its own — missing it is a flash of unstyled content.
        const assets = await evaluate(buildAssets(MANIFEST, ENTRY.id, '/'));

        expect(assets.styleTags).toContain(`href="/${SHARED.css}"`);
    });

    test('preloads a route chunk and everything it needs to run', async () => {
        // Not just the chunk: a route that arrives without the chunks it imports is
        // still one round trip from rendering.
        const tags = (await evaluate(buildAssets(MANIFEST, ENTRY.id, '/'))).preloadTagsFor(
            SETTINGS.id,
        );

        expect(tags).toContain(`<link rel="modulepreload" href="/${SETTINGS.file}">`);
        expect(tags).toContain(`<link rel="modulepreload" href="/${ROUTE_ONLY.file}">`);
        expect(tags).toContain(`<link rel="stylesheet" href="/${SETTINGS.css}">`);
        expect(tags).toContain(`<link rel="stylesheet" href="/${ROUTE_ONLY.css}">`);
    });

    test('leaves what the entry already brings out of a route preload', async () => {
        // The shared chunk and its CSS reach the route, but the page loads them either
        // way — bootstrapModules pulls the one, styleTags links the other. Preloading
        // them again is bytes spent to say nothing.
        const tags = (await evaluate(buildAssets(MANIFEST, ENTRY.id, '/'))).preloadTagsFor(
            SETTINGS.id,
        );

        expect(tags).not.toContain(SHARED.file);
        expect(tags).not.toContain(SHARED.css);
        expect(tags).not.toContain(ENTRY.file);
    });

    test('has nothing to say about a module the build did not split out', async () => {
        const assets = await evaluate(buildAssets(MANIFEST, ENTRY.id, '/'));

        expect(assets.preloadTagsFor('src/pages/Home.tsx')).toBe('');
    });

    test('puts every url under base', async () => {
        const assets = await evaluate(buildAssets(MANIFEST, ENTRY.id, '/app/'));

        expect(assets.bootstrapModules).toEqual([`/app/${ENTRY.file}`]);
        expect(assets.styleTags).toContain(`href="/app/${ENTRY.css}"`);
        expect(assets.preloadTagsFor(SETTINGS.id)).toContain(`href="/app/${SETTINGS.file}"`);
    });

    test('names the client entry when the manifest has no such key', () => {
        // The failure a wrong `clientEntry` option makes: a page that loads no
        // JavaScript at all, which otherwise looks like a hydration bug.
        const missingEntry = 'src/main.tsx';
        expect(() => buildAssets(MANIFEST, missingEntry, '/')).toThrow(missingEntry);
    });
});
