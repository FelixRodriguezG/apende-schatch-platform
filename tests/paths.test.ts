import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greetingText, isReturning, lessonDots, pathSummaries, resumeCopy } from '../src/lib/paths.ts';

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

test('resume points at the current lesson of the recommended path', () => {
  assert.deepEqual(pathSummaries(paths, {}).resume, { pathId: 'ini', lessonId: 'a' });
  assert.deepEqual(pathSummaries(paths, { a: 2 }).resume, { pathId: 'ini', lessonId: 'b' });
  assert.equal(pathSummaries(paths, { a: 1, b: 1, c: 1 }).resume, null);
});

test('the path of the last lesson played wins while it has lessons left', () => {
  const s = pathSummaries(paths, { a: 1 }, 'c');
  assert.equal(s.recommendedId, 'ani');
  assert.deepEqual(s.resume, { pathId: 'ani', lessonId: 'c' });
});

test('reviewing a finished lesson resumes its path at the first lesson without stars', () => {
  const s = pathSummaries(paths, { a: 3 }, 'a');
  assert.deepEqual(s.resume, { pathId: 'ini', lessonId: 'b' });
});

test('a finished or unknown last lesson falls back to the first unfinished path', () => {
  assert.deepEqual(pathSummaries(paths, { a: 1, b: 1 }, 'b').resume, { pathId: 'ani', lessonId: 'c' });
  assert.deepEqual(pathSummaries(paths, {}, 'zzz').resume, { pathId: 'ini', lessonId: 'a' });
  assert.equal(pathSummaries(paths, {}, 'zzz').recommendedId, 'ini');
});

test('a learner returns once there is stored progress or a last lesson', () => {
  assert.equal(isReturning({}, null), false);
  assert.equal(isReturning({ a: 1 }, null), true);
  assert.equal(isReturning({}, 'a'), true);
});

test('the resume button says Empezar on a first visit and Seguir afterwards, in writing and aloud', () => {
  const lesson = { title: 'El gato camina', path: 'Iniciación' };
  assert.deepEqual(resumeCopy(lesson, false), {
    verb: '¡Empezar!',
    speak: 'Empieza con El gato camina, en Iniciación.',
  });
  assert.deepEqual(resumeCopy(lesson, true), {
    verb: '¡Seguir!',
    speak: 'Sigue con El gato camina, en Iniciación.',
  });
});

test('a first visit hears to start with the easiest island', () => {
  assert.equal(
    greetingText('Hugo', 'Iniciación', false),
    '¡Hola, Hugo! Elige una isla para explorar. Empieza por Iniciación: es la más fácil. ' +
      'Cada isla es un poco más difícil que la anterior.',
  );
});

test('a returning learner hears which island is waiting', () => {
  assert.equal(
    greetingText('Hugo', 'Animación', true),
    '¡Hola, Hugo! Elige una isla para explorar. Te espera la isla Animación.',
  );
  assert.equal(
    greetingText('Hugo', 'Iniciación', true),
    '¡Hola, Hugo! Elige una isla para explorar. Te espera la isla Iniciación.',
  );
});

test('island dots: one per lesson, the done lessons filled first, and the words a screen reader hears', () => {
  assert.deepEqual(lessonDots({ doneLessons: 0, totalLessons: 6 }), {
    dots: ['todo', 'todo', 'todo', 'todo', 'todo', 'todo'],
    label: '0 de 6 lecciones hechas',
  });
  assert.deepEqual(lessonDots({ doneLessons: 3, totalLessons: 8 }), {
    dots: ['done', 'done', 'done', 'todo', 'todo', 'todo', 'todo', 'todo'],
    label: '3 de 8 lecciones hechas',
  });
  assert.deepEqual(lessonDots({ doneLessons: 9, totalLessons: 9 }), {
    dots: Array(9).fill('done'),
    label: '9 de 9 lecciones hechas',
  });
});

test('island dots never claim more done lessons than the path has, nor fewer than none', () => {
  assert.deepEqual(lessonDots({ doneLessons: 7, totalLessons: 2 }), {
    dots: ['done', 'done'],
    label: '2 de 2 lecciones hechas',
  });
  assert.deepEqual(lessonDots({ doneLessons: -1, totalLessons: 2 }), {
    dots: ['todo', 'todo'],
    label: '0 de 2 lecciones hechas',
  });
});

test('island dots follow the path summary: a lesson with any star is done', () => {
  const [ini] = pathSummaries(paths, { a: 1 }).paths;
  assert.deepEqual(lessonDots(ini), { dots: ['done', 'todo'], label: '1 de 2 lecciones hechas' });
  // A star after the current lesson does not count yet, as in the path summary.
  const [skipped] = pathSummaries(paths, { b: 3 }).paths;
  assert.deepEqual(lessonDots(skipped), { dots: ['todo', 'todo'], label: '0 de 2 lecciones hechas' });
});

test('with every island finished the greeting congratulates and invites to review', () => {
  assert.equal(
    greetingText('Hugo', null, true),
    '¡Hola, Hugo! ¡Terminaste todas las islas! Puedes repasar la que quieras.',
  );
});
