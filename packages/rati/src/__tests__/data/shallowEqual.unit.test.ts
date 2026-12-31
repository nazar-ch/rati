import { describe, test, expect } from 'vite-plus/test';

import { observable } from 'mobx';

import { shallowEqual } from '#rati/data/shallowEqual.js';

// Each expected answer is the one MobX 6's `comparer.shallow` gives.

class Space {
    constructor(readonly id: string) {}
}
class Page {
    constructor(readonly id: string) {}
}
const tags = ['a'];

const equalRows: readonly [name: string, a: unknown, b: unknown][] = [
    ['two objects of the same members', { id: 'a', tags }, { tags, id: 'a' }],
    ['a member that is NaN on both sides', { size: NaN }, { size: NaN }],
    ['a member that is the same time in two Dates', { at: new Date(5) }, { at: new Date(5) }],
    [
        'a row without a prototype beside a plain one',
        Object.assign(Object.create(null), { id: 'a' }),
        { id: 'a' },
    ],
    ['two instances of one class', new Space('a'), new Space('a')],
    ['two arrays of the same elements', ['a', tags], ['a', tags]],
    ['two maps of the same entries', new Map([['a', tags]]), new Map([['a', tags]])],
    ['an observable map beside a plain one', observable.map([['a', 1]]), new Map([['a', 1]])],
    ['two sets of the same values', new Set(['a']), new Set(['a'])],
    ['two rows that are NaN', NaN, NaN],
];

const differingRows: readonly [name: string, a: unknown, b: unknown][] = [
    ['a member of another value', { id: 'a' }, { id: 'b' }],
    ['a member array rebuilt with the same elements', { tags: ['a'] }, { tags: ['a'] }],
    ['a member object rebuilt with the same members', { owner: {} }, { owner: {} }],
    ['a member that is absent against undefined', { id: 'a', note: undefined }, { id: 'a' }],
    ['a member renamed', { id: undefined }, { key: undefined }],
    ['0 against -0', { size: 0 }, { size: -0 }],
    ['instances of two classes', new Space('a'), new Page('a')],
    ['arrays in another order', ['a', 'b'], ['b', 'a']],
    ['a hole against a value', Array(1), ['a']],
    ['an array against an object of its indexes', ['a'], { 0: 'a' }],
    ['maps whose value was rebuilt', new Map([['a', ['a']]]), new Map([['a', ['a']]])],
    [
        'maps in another order',
        new Map([
            ['a', 1],
            ['b', 1],
        ]),
        new Map([
            ['b', 1],
            ['a', 1],
        ]),
    ],
    ['a map against a longer one', new Map(), new Map([['a', 1]])],
    ['null against an object', null, {}],
];

describe('shallowEqual', () => {
    test.each(equalRows)('%s: equal', (_name, a, b) => {
        expect([shallowEqual(a, b), shallowEqual(b, a)]).toEqual([true, true]);
    });

    test.each(differingRows)('%s: different', (_name, a, b) => {
        expect([shallowEqual(a, b), shallowEqual(b, a)]).toEqual([false, false]);
    });
});
