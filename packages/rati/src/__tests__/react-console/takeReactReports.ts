import { afterEach, beforeEach } from 'vite-plus/test';

/** A line React's development build writes about a case doing what it is there to do. */
export type ReactReport =
    /** An error a boundary caught: the case fails a load or a render on purpose. */
    | 'caught error'
    /** The server and the client renderer sharing one context, which only one process brings. */
    | 'two renderers';

const OPENING: Readonly<Record<ReactReport, RegExp>> = {
    'caught error': /^The above error occurred in (the <|one of your React components)/,
    'two renderers': /^Detected multiple renderers concurrently rendering the same context/,
};

/**
 * Takes the `expected` reports off `console.error` for each case of the calling suite. Every other
 * call is printed, so a warning no case expects still reaches the run. Call it at a file's top.
 */
export function takeReactReports(...expected: readonly ReactReport[]): void {
    let printing: typeof console.error;

    beforeEach(() => {
        printing = console.error;
        // An assignment, never a spy: a case's own spy lands over it and restores to it.
        console.error = (...args: unknown[]) => {
            const texts = args.filter((arg) => typeof arg === 'string');
            const taken = expected.some((report) =>
                texts.some((text) => OPENING[report].test(text)),
            );
            if (!taken) printing(...args);
        };
    });
    afterEach(() => {
        console.error = printing;
    });
}
