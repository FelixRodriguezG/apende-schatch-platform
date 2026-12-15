import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathSummaries } from '../src/lib/paths.ts';

const paths = [
  { id: 'ini', lessonIds: ['a', 'b'] },
  { id: 'ani', lessonIds: ['c'] },
  { id: 'jue', lessonIds: [] },
];

test('without progress the first path with lessons is recommended', () => {
  const s = pathSummaries(paths, {});
  assert.equal(s.recommendedId, 'ini');
  assert.deepEqual(s.paths.map((p) => [p.id, p.doneLessons, p.totalLessons, p.stars, p.maxStars]), [
    ['ini', 0, 2, 0, 6],
    ['ani', 0, 1, 0, 3],
    ['jue', 0, 0, 0, 0],
  ]);
  assert.equal(s.totalStars, 0);
});

test('a finished path passes the recommendation to the next unfinished path', () => {
  const s = pathSummaries(paths, { a: 3, b: 2 });
  assert.equal(s.recommendedId, 'ani');
  assert.equal(s.paths[0].doneLessons, 2);
  assert.equal(s.paths[0].stars, 5);
  assert.equal(s.totalStars, 5);
});

test('a path being played stays recommended even if later paths have progress', () => {
  const s = pathSummaries(paths, { a: 1, c: 3 });
  assert.equal(s.recommendedId, 'ini');
  assert.equal(s.totalStars, 4);
});

test('paths without lessons are never recommended; all finished means none', () => {
  const s = pathSummaries(paths, { a: 1, b: 1, c: 1 });
  assert.equal(s.recommendedId, null);
});
