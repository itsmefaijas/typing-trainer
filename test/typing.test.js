const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../typing.js');
let seed = 3; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
test('fingers', () => { assert.equal(T.FINGER.a, 0); assert.equal(T.FINGER.f, 3); assert.equal(T.FINGER.g, 3); assert.equal(T.FINGER.h, 4); assert.equal(T.FINGER.j, 4); assert.equal(T.FINGER[';'], 7); assert.equal(T.FINGER.p, 7); assert.equal(T.FINGER[' '], 8); });
test('lessons only use their keys', () => {
  const t = T.generate('home', 30, r); assert.equal(t.split(' ').length, 30); assert.match(t, /^[asdfghjkl ]+$/);
  assert.match(T.generate('top', 30, r), /^[asdfghjklqwertyuiop ]+$/);
  assert.match(T.generate('num', 10, r), /^[0-9 ]+$/);
  assert.ok(T.generate('sentences', 12, r).split(' ').length >= 12);
});
test('stats', () => {
  const s = T.stats('hello world', 'hellp wor', 6000); assert.equal(s.correct, 8); assert.equal(s.errors, 1); assert.equal(s.accuracy, 88.9); assert.equal(s.wpm, 16); assert.ok(!s.done);
  assert.ok(T.stats('ab', 'ab', 1000).done);
});
test('weakest keys', () => {
  const m = {}; for (let i = 0; i < 5; i++) T.record(m, 'K', i < 3); for (let i = 0; i < 4; i++) T.record(m, 'a', i < 1); T.record(m, 'z', false);
  assert.deepEqual(T.weakest(m).map(x => x.key), ['a', 'k']);
});
