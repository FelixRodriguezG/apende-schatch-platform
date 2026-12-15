import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessonStars, mapState, parseProgress, saveStars } from '../src/lib/progress.ts';

const ids = ['a', 'b', 'c', 'd'];

test('without progress the first lesson is current and the rest are locked', () => {
  const s = mapState(ids, {});
  assert.deepEqual(s.stops.map((x) => x.status), ['now', 'locked', 'locked', 'locked']);
  assert.equal(s.currentId, 'a');
  assert.equal(s.totalStars, 0);
  assert.equal(s.maxStars, 12);
});

test('lessons with stars are done and the next one is current', () => {
  const s = mapState(ids, { a: 3, b: 2 });
  assert.deepEqual(s.stops.map((x) => x.status), ['done', 'done', 'now', 'locked']);
  assert.deepEqual(s.stops.map((x) => x.stars), [3, 2, 0, 0]);
  assert.equal(s.currentId, 'c');
  assert.equal(s.totalStars, 5);
});

test('when every lesson is done there is no current lesson', () => {
  const s = mapState(['a', 'b'], { a: 1, b: 3 });
  assert.deepEqual(s.stops.map((x) => x.status), ['done', 'done']);
  assert.equal(s.currentId, null);
});

test('stars are clamped to 0..3 and unknown ids are ignored', () => {
  const s = mapState(['a', 'b'], { a: 9, z: 3, b: -1 });
  assert.deepEqual(s.stops.map((x) => x.stars), [3, 0]);
  assert.equal(s.totalStars, 3);
});

test('parseProgress tolerates missing or corrupt storage', () => {
  assert.deepEqual(parseProgress(null), {});
  assert.deepEqual(parseProgress('not json'), {});
  assert.deepEqual(parseProgress('[1,2]'), {});
  assert.deepEqual(parseProgress('{"a":2,"b":"x"}'), { a: 2 });
});

test('saveStars stores the stars of a lesson in empty progress', () => {
  assert.deepEqual(saveStars({}, 'a', 2), { a: 2 });
});

test('saveStars never lowers a higher stored value, but raises a lower one', () => {
  assert.deepEqual(saveStars({ a: 3 }, 'a', 1), { a: 3 });
  assert.deepEqual(saveStars({ a: 1 }, 'a', 3), { a: 3 });
});

test('saveStars clamps stars to 0..3', () => {
  assert.deepEqual(saveStars({}, 'a', 7), { a: 3 });
  assert.deepEqual(saveStars({}, 'a', -2), { a: 0 });
  assert.deepEqual(saveStars({}, 'a', Number.NaN), { a: 0 });
  assert.deepEqual(saveStars({ a: 9 }, 'a', 1), { a: 3 });
});

test('saveStars keeps other lessons untouched and does not mutate its input', () => {
  const before = { a: 1, b: 3 };
  assert.deepEqual(saveStars(before, 'c', 2), { a: 1, b: 3, c: 2 });
  assert.deepEqual(before, { a: 1, b: 3 });
});

test('saveStars tolerates corrupt stored data', () => {
  assert.deepEqual(saveStars(parseProgress('not json'), 'a', 2), { a: 2 });
  assert.deepEqual(saveStars(parseProgress('{"a":"x","b":1}'), 'a', 1), { a: 1, b: 1 });
  assert.deepEqual(saveStars({ a: -4 }, 'a', 0), { a: 0 });
});

test('lessonStars reads the stars of one lesson, clamped to 0..3', () => {
  assert.equal(lessonStars({}, 'a'), 0);
  assert.equal(lessonStars({ a: 2 }, 'a'), 2);
  assert.equal(lessonStars({ a: 9 }, 'a'), 3);
  assert.equal(lessonStars({ a: -1 }, 'a'), 0);
});
