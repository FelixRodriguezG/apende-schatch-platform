/**
 * T12 (S18, S19; odd/tasks/aprende-scratch.md L40): Snake, Flappy loro, piano,
 * Dino corredor, naves, Christmas card and Quiz de preguntas in the curriculum.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { paths } from '../src/data/paths.ts';
import { assetById } from '../src/data/assets.ts';
import { blockCards, paletteOrder } from '../src/data/blocks.ts';
import { categoryNames } from '../src/data/lessons.ts';
import { lessonOrder } from '../src/lib/curriculum.ts';
import { cardsForLabel, resolveCards } from '../src/lib/blocks.ts';

const publicDir = new URL('../public/', import.meta.url);
const ordered = lessonOrder(paths);
const indexOf = new Map(ordered.map((lesson, i) => [lesson.id, i]));
const lesson = (id: string) => ordered.find((l) => l.id === id)!;
const pathIds = (id: string) => paths.find((p) => p.id === id)!.lessons.map((l) => l.id);

test('Animación adds the piano after Miau and the Christmas card last', () => {
  assert.deepEqual(pathIds('animacion'), [
    'el-gato-baila', 'hola', 'miau', 'piano-musical', 'crece-y-encoge', 'cambio-de-escenario',
    'mi-primer-cuento', 'felicitacion-navidad',
  ]);
});

test('Creador goes from easier to harder games, ending with Snake', () => {
  assert.deepEqual(pathIds('creador'), [
    'atrapa-la-manzana-pro', 'lluvia-de-estrellas', 'pong', 'dino-corredor', 'naves', 'quiz',
    'laberinto-niveles', 'vuela-el-loro', 'snake',
  ]);
});

test('renamed lessons keep their ids: Flappy loro and Quiz de preguntas', () => {
  assert.equal(lesson('vuela-el-loro').title, 'Flappy loro');
  assert.equal(lesson('quiz').title, 'Quiz de preguntas');
  assert.match(lesson('quiz').summary, /tus (propias )?preguntas/);
});

test('the Christmas card is personalizable', () => {
  const card = lesson('felicitacion-navidad');
  assert.match(card.title, /Navidad/);
  assert.match(card.summary, /tu familia|tus nombres|tu mensaje/);
});

test('every new lesson has an icon, a short summary, blocks and assets', () => {
  for (const id of ['piano-musical', 'felicitacion-navidad', 'dino-corredor', 'naves', 'snake']) {
    const l = lesson(id);
    assert.ok(l, id);
    assert.ok(l.icon && l.title, id);
    assert.ok(l.summary.length > 0 && l.summary.length <= 80, `${id}: «${l.summary}»`);
    assert.ok(l.blocks.length >= 2, id);
    assert.ok(l.assets.length > 0, id);
  }
  // T7 writes the guides path by path: the Animación ones are done, Creador comes later.
  for (const id of ['dino-corredor', 'naves', 'snake']) assert.equal(lesson(id).guide, undefined, `${id}: guides come with T7`);
  for (const id of ['piano-musical', 'felicitacion-navidad']) assert.ok(lesson(id).guide, `${id}: guide from T7`);
});

test('new Creador games reuse the earlier mini games named in L40', () => {
  const expected: Record<string, string[]> = {
    'dino-corredor': ['salta-la-roca'],
    naves: ['lluvia-de-estrellas'],
    snake: ['teclas-magicas', 'atrapa-la-manzana', 'explota-globos'],
  };
  for (const [id, reused] of Object.entries(expected)) {
    const l = lesson(id);
    for (const r of reused) assert.ok(l.reuses?.includes(r), `${id} should reuse ${r}`);
    for (const r of l.reuses ?? []) assert.ok(indexOf.get(r)! < indexOf.get(id)!, `${id}: ${r} is not earlier`);
  }
});

test('the piano uses the Music extension, in its own category after the others', () => {
  const piano = lesson('piano-musical');
  const music = piano.blocks.filter((b) => b.category === 'music');
  assert.deepEqual(music.map((b) => b.label), ['tocar nota 60 durante 0.25 pulsos', 'fijar instrumento a (1) Piano']);
  assert.ok(music.every((b) => !b.introducedIn));
  assert.equal(categoryNames.music, 'Música');
  assert.equal(paletteOrder[paletteOrder.length - 1], 'music');
});

test('every category has a color token in global.css', () => {
  const css = readFileSync(fileURLToPath(new URL('../src/styles/global.css', import.meta.url)), 'utf8');
  for (const category of paletteOrder) assert.match(css, new RegExp(`--${category}:\\s*#[0-9a-f]{6}`), category);
});

test('the blocks the new lessons introduce have their own card, first taught there', () => {
  const resolved = resolveCards(blockCards, paths);
  const newIds = ['piano-musical', 'felicitacion-navidad', 'dino-corredor', 'naves', 'snake'];
  const introduced = newIds.flatMap((id) => lesson(id).blocks.filter((b) => !b.introducedIn).map((b) => [id, b] as const));
  assert.ok(introduced.length >= 5, 'the new lessons introduce new blocks');
  for (const [id, block] of introduced) {
    const [card] = cardsForLabel(blockCards, block.label);
    assert.ok(card, `${id}: «${block.label}» has no card`);
    assert.equal(card.category, block.category, block.label);
    assert.equal(resolved.find((c) => c.id === card.id)!.lesson.id, id, `${card.id} is first taught in ${id}`);
  }
});

test('the new official Scratch assets are in the catalog and on disk', () => {
  const expected: Record<string, string> = {
    teclado: 'Keyboard', invierno: 'Winter', 'muneco-de-nieve': 'Snowman', regalo: 'Gift', reno: 'Reindeer',
    dinosaurio: 'Dinosaur4', desierto: 'Desert', robot: 'Robot', rayo: 'Lightning', espacio: 'Space',
    serpiente: 'Snake',
  };
  for (const [id, name] of Object.entries(expected)) {
    const asset = assetById(id);
    assert.equal(asset.library.name, name, id);
    assert.ok(existsSync(fileURLToPath(new URL(asset.file.slice(1), publicDir))), `${id}: missing ${asset.file}`);
  }
  assert.ok(lesson('dino-corredor').assets.includes('dinosaurio'));
  assert.ok(lesson('naves').assets.includes('cohete') && lesson('naves').assets.includes('robot'));
  assert.ok(lesson('piano-musical').assets.includes('teclado'));
  assert.ok(lesson('felicitacion-navidad').assets.includes('invierno'));
  assert.ok(lesson('snake').assets.includes('serpiente'));
});
