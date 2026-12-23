// What serve.ts takes from the built server entry, dist/server/entry-server.js: the bundle carries no
// types, so the app asserts them here, and package.json's `imports` pairs the two.
import type { RenderAppResult, RenderAssets } from 'rati/ssr';

export function render(url: string): Promise<RenderAppResult>;
export const assets: RenderAssets;
