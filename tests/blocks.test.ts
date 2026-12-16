import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockCards, paletteOrder } from '../src/data/blocks.ts';
import { assetById } from '../src/data/assets.ts';
import { paths } from '../src/data/paths.ts';
import { lessonOrder } from '../src/lib/curriculum.ts';
import { blockText } from '../src/lib/script.ts';
import { STORAGE_KEY, parseProgress } from '../src/lib/progress.ts';
import {
  KNOWN_KEY, albumCounts, cardName, cardVisible, cardsForBlock, cardsForLabel, countLabels, isLearned, parseKnown,
  resolveCards, speakText, toggleKnown,
} from '../src/lib/blocks.ts';

const ordered = lessonOrder(paths);
const ids = blockCards.map((card) => card.id);
const resolved = resolveCards(blockCards, paths);
const byId = new Map(resolved.map((card) => [card.id, card]));

test('catalog ids are unique and kebab-case', () => {
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z]+(-[a-z]+)*$/, id);
});

test('ids linked from design/estructuras (/fichas/#<id>) exist', () => {
  const linked = [
    'goto', 'ifelse', 'repeatuntil', 'waituntil', 'setvar', 'clickme', 'random', 'stop', 'broadcast',
    'receive', 'clone', 'clonestart', 'deleteclone', 'define', 'changey',
    'flag', 'key', 'move', 'turn', 'bounce', 'say', 'costume', 'repeat', 'forever', 'wait', 'if', 'touching', 'score',
  ];
  for (const id of linked) assert.ok(ids.includes(id), id);
  assert.equal(cardName(byId.get('random')!), 'ir a posición aleatoria');
});

test('the cat reads the block, what it does and where it is learned', () => {
  const move = byId.get('move')!;
  assert.equal(
    speakText(move, true),
    'Bloque «mover 10 pasos». El gato camina un poquito. Lo aprendiste en la lección 1, El gato camina.',
  );
  assert.equal(
    speakText(byId.get('key')!, false),
    'Bloque «al presionar tecla espacio». Es una sorpresa: lo aprenderás en la lección 6, Teclas mágicas.',
  );
});

test('the colour of «¿tocando el color …?» is picked like a value; other icons are part of the block', () => {
  const colour = (icon: string, name: string) =>
    cardsForBlock(blockCards, { shape: 'boolean', parts: ['¿tocando el color', { icon, name }, '?'] }).map((c) => c.id);
  assert.deepEqual(colour('🟦', 'azul'), ['touching-color']);
  assert.deepEqual(colour('🟩', 'verde'), ['touching-color']);
  assert.deepEqual(colour('🟥', 'rojo'), ['touching-color']);
  // ↺ is another block («girar ↺»), not a value of «girar ↻».
  const turnLeft = { shape: 'stack' as const, parts: ['girar', { icon: '↺', name: 'a la izquierda' }, { input: '15' }, 'grados'] };
  assert.deepEqual(cardsForBlock(blockCards, turnLeft), []);
});

test('every lesson block label maps to exactly one catalog card', () => {
  for (const lesson of ordered) {
    for (const block of lesson.blocks) {
      const found = cardsForLabel(blockCards, block.label);
      assert.equal(found.length, 1, `${lesson.id}: «${block.label}» maps to ${found.map((c) => c.id).join(', ') || 'nothing'}`);
      assert.equal(found[0].category, block.category, `${lesson.id}: «${block.label}» category`);
    }
  }
  assert.deepEqual(cardsForLabel(blockCards, 'no existe'), []);
});

test('every card is taught by a lesson and its first lesson is the earliest one in the overall order', () => {
  assert.equal(resolved.length, blockCards.length);
  for (const card of resolved) {
    for (const label of card.labels) {
      assert.ok(ordered.some((l) => l.blocks.some((b) => b.label === label)), `${card.id}: «${label}» is in no lesson`);
    }
    const teaching = ordered.filter((l) => l.blocks.some((b) => card.labels.includes(b.label)));
    assert.ok(teaching.length > 0, `${card.id} is taught by no lesson`);
    assert.equal(card.lesson.id, teaching[0].id, card.id);
    assert.equal(card.lesson.number, teaching[0].number, card.id);
    assert.equal(card.lesson.title, teaching[0].title, card.id);
  }
  assert.deepEqual(
    ['move', 'turn', 'repeat', 'costume', 'touching', 'score', 'define'].map((id) => byId.get(id)!.lesson.id),
    ['el-gato-camina', 'gira-y-vuelve', 'otra-vez', 'el-gato-baila', 'no-toques-el-borde', 'explota-globos', 'laberinto-niveles'],
  );
  assert.equal(byId.get('move')!.lesson.pathTitle, 'Iniciación');
});

test('resolveCards fails for a card no lesson teaches', () => {
  const orphan = { ...blockCards[0], id: 'orphan', labels: ['bloque que nadie enseña'] };
  assert.throws(() => resolveCards([orphan], paths), /orphan/);
});

test('cards come in Scratch palette order with a shape, a short line and a valid effect', () => {
  const order = blockCards.map((card) => paletteOrder.indexOf(card.category));
  assert.ok(order.every((n) => n >= 0));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  const shapes = ['hat', 'stack', 'c-block', 'c-else', 'boolean', 'reporter', 'cap'];
  for (const card of blockCards) {
    assert.ok(shapes.includes(card.shape), `${card.id}: ${card.shape}`);
    assert.ok(card.parts.length > 0, card.id);
    assert.ok(card.does.length > 0 && card.does.length <= 45, `${card.id}: «${card.does}» is too long`);
    assert.ok(card.fx.length > 0 && card.fxLabel.length > 0, card.id);
    for (const part of card.fx) if ('sprite' in part) assert.doesNotThrow(() => assetById(part.sprite), card.id);
  }
  assert.equal(blockText(byId.get('if')!), 'si … entonces');
});

test('a block is learned when the lesson that first teaches it has at least one star', () => {
  assert.equal(isLearned('el-gato-camina', {}), false);
  assert.equal(isLearned('el-gato-camina', { 'el-gato-camina': 0 }), false);
  assert.equal(isLearned('el-gato-camina', { 'el-gato-camina': 1 }), true);
  assert.equal(isLearned('el-gato-camina', { 'el-gato-camina': 3 }), true);
  assert.equal(isLearned('el-gato-camina', { 'gira-y-vuelve': 3 }), false);
  assert.equal(isLearned('el-gato-camina', parseProgress('{"el-gato-camina":"x"}')), false);
  assert.equal(isLearned('el-gato-camina', parseProgress('not json')), false);
  // move is taught first in el-gato-camina; turn only in gira-y-vuelve.
  const progress = parseProgress('{"el-gato-camina":2}');
  assert.equal(isLearned(byId.get('move')!.lesson.id, progress), true);
  assert.equal(isLearned(byId.get('turn')!.lesson.id, progress), false);
});

test('"¡Me lo sé!" uses its own storage key', () => {
  assert.equal(KNOWN_KEY, 'aprende-scratch:known');
  assert.notEqual(KNOWN_KEY, STORAGE_KEY);
});

test('parseKnown tolerates missing or corrupt storage and ignores unknown ids', () => {
  const valid = ['move', 'turn', 'flag'];
  assert.deepEqual(parseKnown(null, valid), []);
  assert.deepEqual(parseKnown('', valid), []);
  assert.deepEqual(parseKnown('not json', valid), []);
  assert.deepEqual(parseKnown('{"move":true}', valid), []);
  assert.deepEqual(parseKnown('"move"', valid), []);
  assert.deepEqual(parseKnown('["move", 3, null, "nope", "flag", "move"]', valid), ['move', 'flag']);
  // Kept in catalog order.
  assert.deepEqual(parseKnown('["flag","move"]', valid), ['move', 'flag']);
});

test('toggleKnown adds and removes ids, ignores unknown ones and does not mutate its input', () => {
  const valid = ['move', 'turn', 'flag'];
  const before = ['flag'];
  assert.deepEqual(toggleKnown(before, 'move', valid), ['move', 'flag']);
  assert.deepEqual(before, ['flag']);
  assert.deepEqual(toggleKnown(['move', 'flag'], 'move', valid), ['flag']);
  assert.deepEqual(toggleKnown(['flag'], 'nope', valid), ['flag']);
  assert.deepEqual(toggleKnown(parseKnown('not json', valid), 'turn', valid), ['turn']);
  assert.deepEqual(toggleKnown(['flag', 'nope'], 'turn', valid), ['turn', 'flag']);
});

test('albumCounts counts learned cards, and known cards only among the learned ones', () => {
  const cards = [
    { id: 'move', lessonId: 'a' }, { id: 'flag', lessonId: 'a' }, { id: 'turn', lessonId: 'b' }, { id: 'if', lessonId: 'c' },
  ];
  assert.deepEqual(albumCounts(cards, {}, []), { total: 4, learned: 0, known: 0 });
  assert.deepEqual(albumCounts(cards, { a: 1, b: 2 }, ['move', 'if']), { total: 4, learned: 3, known: 1 });
  assert.deepEqual(albumCounts(cards, { a: 0 }, ['move']), { total: 4, learned: 0, known: 0 });
});

test('countLabels reads like the artboard counter', () => {
  assert.deepEqual(countLabels({ total: 46, learned: 5, known: 2 }), ['📘 Tienes 5 de 46 fichas', '⭐ 2 me las sé']);
  assert.deepEqual(countLabels({ total: 46, learned: 1, known: 1 }), ['📘 Tienes 1 de 46 fichas', '⭐ 1 me la sé']);
});

test('cardVisible applies the color filter and "Solo las que me sé"', () => {
  const all = { category: 'all', knownOnly: false };
  const motion = { category: 'motion', knownOnly: false };
  const knownOnly = { category: 'all', knownOnly: true };
  const learnedKnown = { category: 'motion', learned: true, known: true };
  const learnedOnly = { category: 'motion', learned: true, known: false };
  const lockedKnown = { category: 'looks', learned: false, known: true };
  assert.equal(cardVisible(learnedOnly, all), true);
  assert.equal(cardVisible(lockedKnown, all), true);
  assert.equal(cardVisible(learnedOnly, motion), true);
  assert.equal(cardVisible(lockedKnown, motion), false);
  assert.equal(cardVisible(learnedKnown, knownOnly), true);
  assert.equal(cardVisible(learnedOnly, knownOnly), false);
  assert.equal(cardVisible(lockedKnown, knownOnly), false);
  assert.equal(cardVisible(learnedKnown, { category: 'looks', knownOnly: true }), false);
});

/* L52 decisions D1-D3 for the Creador guides. */
test('D1: «… = …» is an Operadores card first taught in Atrapa la manzana PRO', () => {
  const equals = byId.get('equals')!;
  assert.equal(equals.category, 'operators');
  assert.equal(equals.shape, 'boolean');
  assert.equal(cardName(equals), '= 50');
  assert.equal(equals.lesson.id, 'atrapa-la-manzana-pro');
  assert.deepEqual(cardsForLabel(blockCards, '… = …').map((c) => c.id), ['equals']);
});

test('D2: a variable block and a my-block call match their card whatever their name', () => {
  const variable = (name: string) => cardsForBlock(blockCards, { shape: 'reporter', category: 'variables', parts: [name] }).map((c) => c.id);
  assert.deepEqual(variable('velocidad y'), ['variable']);
  assert.deepEqual(variable('vidas'), ['variable']);
  assert.deepEqual(variable('largo'), ['variable']);
  const call = (name: string) => cardsForBlock(blockCards, { shape: 'stack', category: 'myblocks', parts: [name] }).map((c) => c.id);
  assert.deepEqual(call('aletear'), ['myblock']);
  assert.deepEqual(call('siguiente nivel'), ['myblock']);
  // Other round blocks keep their words: «respuesta» is not a variable.
  assert.deepEqual(cardsForBlock(blockCards, { shape: 'reporter', category: 'sensing', parts: ['respuesta'] }).map((c) => c.id), ['answer']);
  assert.deepEqual(cardsForBlock(blockCards, { shape: 'reporter', category: 'sensing', parts: ['velocidad y'] }), []);
  // The round variable block is first taught in Pong («vidas»); Snake's «largo» builds on it.
  assert.equal(byId.get('variable')!.lesson.id, 'pong');
  const snake = ordered.find((l) => l.id === 'snake')!;
  assert.equal(snake.blocks.find((b) => b.label === 'largo')!.introducedIn, 'pong');
});

test('D3: the physics labels say «velocidad y»', () => {
  assert.deepEqual(cardsForLabel(blockCards, 'sumar a velocidad y -1').map((c) => c.id), ['score']);
  assert.deepEqual(cardsForLabel(blockCards, 'cambiar y por velocidad y').map((c) => c.id), ['changey']);
  assert.deepEqual(cardsForLabel(blockCards, 'sumar a velocidad -1'), []);
  assert.deepEqual(cardsForLabel(blockCards, 'cambiar y por velocidad'), []);
});
