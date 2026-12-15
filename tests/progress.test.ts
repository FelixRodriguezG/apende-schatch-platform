import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapState, parseProgress } from '../src/lib/progress.ts';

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
