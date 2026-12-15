import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { paths } from '../src/data/paths.ts';
import { assets } from '../src/data/assets.ts';
import { lessonAssets, lessonOrder, reuseText, introducedText } from '../src/lib/curriculum.ts';
import { layoutStops, roadPath } from '../src/lib/map.ts';

const publicDir = new URL('../public/', import.meta.url);
const ordered = lessonOrder(paths);
const indexOf = new Map(ordered.map((lesson, i) => [lesson.id, i]));

test('paths come in difficulty order with 6/8/8/9 lessons', () => {
  assert.deepEqual(
    paths.map((p) => [p.id, p.level, p.lessons.length]),
    [['iniciacion', 1, 6], ['animacion', 2, 8], ['juegos', 3, 8], ['creador', 4, 9]],
  );
});

test('lesson ids are unique across all paths and keep the ids of stored progress', () => {
  const ids = ordered.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 31);
  for (const kept of ['el-gato-camina', 'otra-vez', 'el-gato-baila', 'quiz', 'vuela-el-loro']) assert.ok(ids.includes(kept), kept);
});

test('lessons are numbered 1..N inside each path', () => {
  for (const path of paths) {
    assert.deepEqual(path.lessons.map((l) => l.number), path.lessons.map((_, i) => i + 1), path.id);
  }
});

test('every introducedIn points to a lesson that comes earlier in the overall order', () => {
  for (const lesson of ordered) {
    for (const block of lesson.blocks) {
      if (!block.introducedIn) continue;
      const at = indexOf.get(block.introducedIn);
      assert.ok(at !== undefined, `${lesson.id}: unknown ${block.introducedIn}`);
      assert.ok(at < indexOf.get(lesson.id)!, `${lesson.id}: ${block.introducedIn} is not earlier`);
    }
  }
});

test('every reuses id exists and comes earlier; only Creador lessons reuse games', () => {
  for (const lesson of ordered) {
    for (const id of lesson.reuses ?? []) {
      const at = indexOf.get(id);
      assert.ok(at !== undefined, `${lesson.id}: unknown ${id}`);
      assert.ok(at < indexOf.get(lesson.id)!, `${lesson.id}: ${id} is not earlier`);
    }
  }
  const creador = paths.find((p) => p.id === 'creador')!;
  assert.ok(creador.lessons.every((l) => (l.reuses ?? []).length > 0));
  assert.ok(paths.filter((p) => p.id !== 'creador').every((p) => p.lessons.every((l) => !l.reuses)));
});

test('the el-gato-baila guide is kept as lesson 1 of Animación', () => {
  const animacion = paths.find((p) => p.id === 'animacion')!;
  assert.equal(animacion.lessons[0].id, 'el-gato-baila');
  assert.equal(animacion.lessons[0].guide?.steps.length, 5);
});

test('every asset a lesson uses is in the catalog and its files exist under public/', () => {
  const ids = assets.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const asset of assets) {
    assert.ok(asset.file.startsWith('/scratch/'), asset.id);
    for (const file of [asset.file, ...(asset.costumes ?? [])]) {
      assert.ok(existsSync(fileURLToPath(new URL(file.slice(1), publicDir))), `${asset.id}: missing ${file}`);
    }
  }
  for (const lesson of ordered) {
    assert.ok(lesson.assets.length > 0, `${lesson.id} uses no Scratch asset`);
    for (const id of lesson.assets) assert.ok(ids.includes(id), `${lesson.id}: ${id} not in the catalog`);
    assert.equal(lessonAssets(lesson).length, lesson.assets.length);
  }
});

test('map stops stay inside the map and never overlap', () => {
  const MIN_DISTANCE = 20;
  for (const path of paths) {
    const stops = layoutStops(path.lessons.length);
    assert.equal(stops.length, path.lessons.length, path.id);
    for (const { x, y } of stops) {
      assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `${path.id}: ${x},${y}`);
    }
    for (let i = 0; i < stops.length; i++) {
      for (let j = i + 1; j < stops.length; j++) {
        const d = Math.hypot(stops[i].x - stops[j].x, stops[i].y - stops[j].y);
        assert.ok(d >= MIN_DISTANCE, `${path.id}: stops ${i + 1} and ${j + 1} are ${d.toFixed(1)} apart`);
      }
    }
  }
});

test('the road starts at the first stop and passes through every stop', () => {
  const stops = layoutStops(8);
  const d = roadPath(stops);
  assert.ok(d.startsWith(`M${stops[0].x} ${stops[0].y}`), d);
  for (const { x, y } of stops.slice(1)) assert.ok(d.includes(`${x} ${y}`), `${x} ${y} not on ${d}`);
  assert.equal(roadPath([]), '');
});

test('reuseText names the mini games a Creador lesson builds on', () => {
  const pro = ordered.find((l) => l.id === 'atrapa-la-manzana-pro')!;
  assert.equal(
    reuseText(pro, ordered),
    'Usarás lo que construiste en: Atrapa la manzana, Explota globos y Contrarreloj',
  );
  assert.equal(reuseText(ordered.find((l) => l.id === 'otra-vez')!, ordered), null);
});

test('introducedText keeps the "lección N" line and names other paths', () => {
  const otraVez = ordered.find((l) => l.id === 'otra-vez')!;
  assert.equal(introducedText(otraVez, paths), 'Usarás lo que aprendiste en la lección 1.');
  const baila = ordered.find((l) => l.id === 'el-gato-baila')!;
  assert.equal(
    introducedText(baila, paths),
    'Usarás lo que aprendiste en la lección 3 y 5 de Iniciación.',
  );
  assert.equal(introducedText(ordered[0], paths), null);
});
