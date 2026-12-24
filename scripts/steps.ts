// scripts/steps.ts — the starts ci.ts makes: a gate step with the terminal attached, and each
// workspace's build as its package.json `build` script composes it, one operation of
// @jnana-app/commands per command of the script.

import { readFileSync } from 'node:fs';
import { copyFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

import type { Started } from '@jnana-app/commands/command';
import { type CompileReport, type Tsc, TscFailure } from '@jnana-app/commands/tsc';
import { type Vp, VpFailure } from '@jnana-app/commands/vp';
import { packageFile } from '@jnana-app/kit/lib/installed-package';

/** Copies the step's output to this process's own and answers its exit status; a SIGINT here
 *  reaches the step, which leads a process group of its own, and then ends this process. */
export async function attached(step: Started): Promise<number> {
    step.stdout?.pipe(process.stdout, { end: false });
    step.stderr?.pipe(process.stderr, { end: false });
    const interrupt = (): void => {
        step.kill({ signal: 'SIGINT' });
        // why-void: `exited` never rejects (it answers how the program ended), so nothing escapes.
        void step.exited.then(() => process.exit(130));
    };
    process.once('SIGINT', interrupt);
    const { status } = await step.exited;
    process.off('SIGINT', interrupt);
    return status;
}

/** The absolute path of the `tsc` bin of the `typescript` package rati declares. */
export function declaredCompiler(): string {
    // `typescript`'s `exports` leaves out `bin/tsc`, so the bin is read off its manifest.
    const manifestPath = packageFile('typescript/package.json', import.meta.url);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { bin?: { tsc?: unknown } };
    const bin = manifest.bin?.tsc;
    if (typeof bin !== 'string') throw new Error(`${manifestPath} declares no \`tsc\` bin`);
    return path.join(path.dirname(manifestPath), bin);
}

/** The wrappers a workspace build starts through, and the compiler `tsc` runs. */
export interface BuildPrograms {
    readonly vp: Vp;
    readonly tsc: Tsc;
    readonly compiler: string;
}

/** A workspace ci.ts builds, by its package name. */
export type Workspace = 'rati' | 'demo' | 'ssr-demo';

const WORKSPACE_DIRS: Record<Workspace, string> = {
    rati: 'packages/rati',
    demo: 'examples/demo',
    'ssr-demo': 'examples/ssr',
};

/** The status answered for a failed build step whose operation hands over none: a compile that
 *  printed diagnostics, or a program that a signal ended or that never started. */
const STEP_FAILED = 1;

/** Builds `workspace` of the checkout at `root`, its output streamed, and answers the status of
 *  the first step that failed, its failure printed, or `0` where none did. */
export async function buildWorkspace(
    workspace: Workspace,
    programs: BuildPrograms,
    root: string,
): Promise<number> {
    try {
        const clean = await runBuild(workspace, programs, root);
        return clean ? 0 : STEP_FAILED;
    } catch (error) {
        if (!(error instanceof VpFailure || error instanceof TscFailure)) throw error;
        process.stderr.write(error.stderr);
        console.error(`${workspace}: ${error.program} ${error.why}`);
        return error.status ?? STEP_FAILED;
    }
}

/** Runs the steps of `workspace`'s build in order, and answers false at a compile that printed
 *  diagnostics; a program that failed throws. */
async function runBuild(
    workspace: Workspace,
    { vp, tsc, compiler }: BuildPrograms,
    root: string,
): Promise<boolean> {
    const cwd = path.join(root, WORKSPACE_DIRS[workspace]);
    switch (workspace) {
        case 'rati': {
            vp.build({ cwd, streamed: true });
            const project = 'tsconfig.build.json';
            if (!reported(tsc.emitProject({ compiler, project, cwd, streamed: true })))
                return false;
            const client = path.join('vite', 'client.d.ts');
            await copyFile(path.join(cwd, 'src', client), path.join(cwd, 'dist', client));
            return true;
        }
        case 'demo': {
            const project = 'src/tsconfig.json';
            if (!reported(tsc.checkProject({ compiler, project, cwd, streamed: true })))
                return false;
            vp.build({ cwd, streamed: true });
            return true;
        }
        case 'ssr-demo':
            vp.build({ cwd, streamed: true });
            return true;
    }
}

/** Prints the stderr of a compile, which `streamed` leaves captured, and answers whether the
 *  compile printed no diagnostic. */
function reported({ clean, stderr }: CompileReport): boolean {
    process.stderr.write(stderr);
    return clean;
}
