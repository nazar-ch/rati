// The React act environment, declared runner-level — the contract rati/testing documents: the
// suites drive `act` at the test top level, and rati/testing's helpers scope the flag around their
// own calls only (src/testing/actEnvironment.ts).
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// jsdom lays nothing out: its `scrollTo` moves nothing and prints "Not implemented" past the console.
// The router scrolls two frames after a navigation, when the case that navigated is often over.
if ('document' in globalThis) (globalThis as { scrollTo?: () => void }).scrollTo = () => {};
