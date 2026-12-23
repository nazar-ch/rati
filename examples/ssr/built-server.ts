// What serve.ts takes from the built server entry, dist/server/entry-server.js: the bundle carries no
// types, so the app asserts them here, and package.json's `imports` pairs the two. Never a `.d.ts`:
// `skipLibCheck` hides an error in one, and what it types turns into `any` unreported.
import type { RenderAppResult, RenderAssets } from 'rati/ssr';

export declare function render(url: string): Promise<RenderAppResult>;
export declare const assets: RenderAssets;
