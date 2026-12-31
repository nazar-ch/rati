// Ported from https://github.com/mobxjs/mobx/blob/mobx%406.16.1/packages/mobx/src/utils/eq.ts, the
// `comparer.shallow` of MobX 6: MobX 7 exports it under another name, and no name is in both.

/** Whether two rows hold the same members, where a plain object or an array equals only itself. */
export function shallowEqual(a: unknown, b: unknown): boolean {
    return equalWithin(a, b, 1);
}

/** `depth` counts the levels of arrays and objects still to enter. */
function equalWithin(a: unknown, b: unknown, depth: number): boolean {
    if (Object.is(a, b)) return true;
    // Past `Object.is`, a primitive equals only its wrapper object, and `NaN` not even that.
    if (a === null || a === undefined || b === null || b === undefined || Number.isNaN(a)) {
        return false;
    }
    if (!isReference(a) && typeof b !== 'object') return false;

    const tag = tagOf(a);
    if (tag !== tagOf(b)) return false;
    switch (tag) {
        case '[object String]':
        case '[object RegExp]':
            return String(a as string | RegExp) === String(b as string | RegExp);
        case '[object Number]':
            return Object.is(Number(a), Number(b));
        case '[object Boolean]':
        case '[object Date]':
            return Number(a) === Number(b);
        case '[object Symbol]':
            return false;
        // By tag, which an observable map or set shares with a plain one.
        case '[object Map]':
        case '[object Set]':
            return entriesEqual(a as MapOrSet, b as MapOrSet, depth);
        case '[object Array]':
            return depth > 0 && elementsEqual(a as unknown[], b as unknown[], depth - 1);
        default:
            if (typeof a !== 'object' || typeof b !== 'object') return false;
            return depth > 0 && propertiesEqual(a, b, depth - 1);
    }
}

type MapOrSet = ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>;

/** In iteration order. The entry pairs are a level of their own, so `depth` passes unspent. */
function entriesEqual(a: MapOrSet, b: MapOrSet, depth: number): boolean {
    const entriesOfA = [...a.entries()];
    const entriesOfB = [...b.entries()];
    return (
        entriesOfA.length === entriesOfB.length &&
        entriesOfA.every((entry, index) => equalWithin(entry, entriesOfB[index], depth))
    );
}

function elementsEqual(a: readonly unknown[], b: readonly unknown[], depth: number): boolean {
    if (a.length !== b.length) return false;
    // By index: `every` skips the holes of a sparse array.
    for (let index = 0; index < a.length; index++) {
        if (!equalWithin(a[index], b[index], depth)) return false;
    }
    return true;
}

function propertiesEqual(a: object, b: object, depth: number): boolean {
    if (!constructedAlike(a, b)) return false;
    const keys = Object.keys(a);
    return (
        keys.length === Object.keys(b).length &&
        keys.every(
            (key) =>
                Object.hasOwn(b, key) &&
                equalWithin(
                    (a as Record<string, unknown>)[key],
                    (b as Record<string, unknown>)[key],
                    depth,
                ),
        )
    );
}

/** An object without a constructor is alike to any, and so are the `Object`s of two realms. */
function constructedAlike(a: object, b: object): boolean {
    return (
        a.constructor === b.constructor ||
        (isRealmObject(a.constructor) && isRealmObject(b.constructor)) ||
        !('constructor' in a) ||
        !('constructor' in b)
    );
}

/** Only a realm's `Object` and `Function` are instances of themselves. */
function isRealmObject(constructor: unknown): boolean {
    return typeof constructor === 'function' && constructor instanceof constructor;
}

function isReference(value: unknown): boolean {
    return typeof value === 'object' || typeof value === 'function';
}

function tagOf(value: unknown): string {
    return Object.prototype.toString.call(value);
}
