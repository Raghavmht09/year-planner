// Only the main habits may fill a day. Runs the real data.js.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const { S, dayScore } = new Function('localStorage', readFileSync(new URL('../public/data.js', import.meta.url), 'utf8') + ';return { S, dayScore };')({ getItem: () => null });
const day = (x, core = ['a', 'b', 'c']) => { S.habits = { kind: 'habits', list: ['a', 'b', 'c', 'x', 'y'].map(id => ({ id, target: 7, core: core.includes(id) })) }; S['d_2027-01-02'] = { kind: 'day', tasks: [], h: {}, ...x }; return dayScore('2027-01-02'); };
const busy = { focus: 'f', fdone: true, tasks: [{ done: true }, { done: true }, { done: true }], h: { x: 1, y: 1 }, p: { mom: 1 } };
assert.equal(day(busy).p, 0, 'tasks, people and other habits never move the climb');
assert.equal(day(busy).all, 7, 'but they are all counted as good things');
assert.equal(day({ ...busy, h: { a: 1, b: 1, x: 1 } }).p, 67, 'two of three is not the top');
assert.equal(day({ h: { a: 1, b: 1, c: 1 } }).p, 100, 'all three is the top');
assert.equal(day({ h: { a: 1, b: 1 } }, ['a', 'b']).p, 100, 'with two main habits, both are the top');
assert.equal(day({ energy: 1, h: { b: 1 } }).p, 100, 'on a low day any main habit is the top');
assert.equal(day({ ...busy, energy: 1 }).p, 0, 'even on a low day, tasks are not');
assert.equal(day(busy, []).p, 0, 'no main habits, no climb');
assert.equal(dayScore('2027-01-03').p, 0, 'an empty day');
console.log('Day score holds');
