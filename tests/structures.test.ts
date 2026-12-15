import { test } from 'node:test';
import assert from 'node:assert/strict';
import { structures } from '../src/data/structures.ts';
import { blockCards } from '../src/data/blocks.ts';
import { assetById } from '../src/data/assets.ts';
import { paths } from '../src/data/paths.ts';
import type { ScriptBlock } from '../src/data/lessons.ts';
import { lessonOrder } from '../src/lib/curriculum.ts';
import { cardsForBlock, resolveCards } from '../src/lib/blocks.ts';
import { parseProgress } from '../src/lib/progress.ts';
import { blockText, flattenScript, scriptAt, type ScriptNode } from '../src/lib/script.ts';
import {
  exampleScript, isStructureLearned, scriptBlocks, startStructureId, stateLabel, structureStates, whereText,
} from '../src/lib/structures.ts';

const ordered = lessonOrder(paths);
const lessonIndex = new Map(ordered.map((lesson, i) => [lesson.id, i]));
const resolved = new Map(resolveCards(blockCards, paths).map((card) => [card.id, card]));
const cardIds = blockCards.map((card) => card.id);
const ids = structures.map((s) => s.id);
const byId = new Map(structures.map((s) => [s.id, s]));

/** A script as words: C-blocks as [block, [inside…]], «si … si no» as [block, [sí…], [si no…]]. */
const tree = (nodes: ScriptNode[]): unknown[] =>
  nodes.map((n) => {
    if (n.block.shape === 'c-else') return [blockText(n.block), tree(n.children), tree(n.otherwise ?? [])];
    return n.block.shape === 'c-block' ? [blockText(n.block), tree(n.children)] : blockText(n.block);
  });
const scripts = (id: string) => byId.get(id)!.scripts.map((script) => tree(exampleScript(script.blocks)));

test('the 12 structures of L30 come from easy to hard with unique ids', () => {
  assert.deepEqual(ids, [
    'secuencia', 'repetir', 'por-siempre', 'si', 'vigilar', 'si-no',
    'hasta', 'contador', 'cuenta-atras', 'mensajes', 'clones', 'mis-bloques',
  ]);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of structures) {
    assert.match(s.id, /^[a-z]+(-[a-z]+)*$/, s.id);
    assert.ok(s.icon && s.short && s.name && s.tech && s.speak, s.id);
    assert.ok(s.analogy.length > 0 && s.analogy.length <= 80 && !s.analogy.includes('\n'), `${s.id}: «${s.analogy}»`);
  }
});

test('"se hace con" only points at earlier rungs', () => {
  assert.deepEqual(structures[0].uses, []);
  structures.forEach((s, i) => {
    assert.equal(new Set(s.uses).size, s.uses.length, s.id);
    for (const used of s.uses) {
      const at = ids.indexOf(used);
      assert.ok(at >= 0 && at < i, `${s.id} uses «${used}», which is not an earlier structure`);
    }
  });
  assert.deepEqual(byId.get('vigilar')!.uses, ['por-siempre', 'si']);
});

test('every lesson exists in the curriculum, in learning order, and every card exists in the album', () => {
  for (const s of structures) {
    assert.ok(s.lessons.length > 0, `${s.id} has no lessons`);
    assert.equal(new Set(s.lessons).size, s.lessons.length, s.id);
    for (const id of s.lessons) assert.ok(lessonIndex.has(id), `${s.id}: lesson ${id} does not exist`);
    const at = s.lessons.map((id) => lessonIndex.get(id)!);
    assert.deepEqual(at, [...at].sort((a, b) => a - b), `${s.id}: lessons out of learning order`);
    assert.ok(s.cards.length > 0, s.id);
    assert.equal(new Set(s.cards).size, s.cards.length, s.id);
    for (const id of s.cards) assert.ok(cardIds.includes(id), `${s.id}: card ${id} does not exist`);
  }
  // Lessons renamed or added after the artboard (L40, L41).
  assert.ok(byId.get('mensajes')!.lessons.includes('felicitacion-navidad'));
  assert.ok(byId.get('clones')!.lessons.includes('naves'));
});

test('every example block is exactly one album card, listed in the recipe and taught by its first lesson', () => {
  for (const s of structures) {
    assert.ok(s.scripts.length > 0, s.id);
    const first = lessonIndex.get(s.lessons[0])!;
    for (const script of s.scripts) {
      assert.doesNotThrow(() => assetById(script.sprite), s.id);
      for (const block of scriptBlocks(exampleScript(script.blocks))) {
        const found = cardsForBlock(blockCards, block);
        const words = `${s.id}: «${blockText(block)}»`;
        assert.equal(found.length, 1, `${words} maps to ${found.map((c) => c.id).join(', ') || 'nothing'}`);
        assert.equal(found[0].category, block.category, `${words} category`);
        // The 🏁 start block is shown with Secuencia only, not repeated in every recipe.
        if (found[0].id !== 'flag' || s.id === 'secuencia') {
          assert.ok(s.cards.includes(found[0].id), `${words}: card ${found[0].id} missing from the recipe`);
        }
        const taught = resolved.get(found[0].id)!.lesson.id;
        assert.ok(lessonIndex.get(taught)! <= first, `${words} is first taught in ${taught}, after ${s.lessons[0]}`);
      }
    }
  }
});

test('example blocks nest inside earlier C-blocks and conditions sit in hexagon slots', () => {
  for (const s of structures) {
    for (const script of s.scripts) {
      const seen = new Map<string, ScriptBlock>();
      for (const block of script.blocks) {
        assert.ok(!seen.has(block.id), `${s.id}: repeated id ${block.id}`);
        if (block.inside) {
          const parent = seen.get(block.inside);
          assert.ok(parent && (parent.shape === 'c-block' || parent.shape === 'c-else'), `${s.id}: ${block.id} inside ${block.inside}`);
          if (block.branch === 'else') assert.equal(parent!.shape, 'c-else', `${s.id}: ${block.id} «si no» arm`);
        } else assert.equal(block.branch, undefined, s.id);
        if (block.condition) {
          assert.equal(block.condition.shape, 'boolean', `${s.id}: ${block.id} condition`);
          assert.ok(block.parts.some((p) => typeof p === 'object' && 'hex' in p), `${s.id}: ${block.id} has no slot`);
        }
        seen.set(block.id, block);
      }
    }
  }
  const flag = 'al hacer clic en bandera verde';
  assert.deepEqual(scripts('por-siempre'), [[flag, ['por siempre', ['mover 10 pasos', 'rebotar si toca un borde']]]]);
  assert.deepEqual(scripts('vigilar'), [[
    flag, ['por siempre', ['mover 10 pasos', ['si ¿tocando borde ▾ ? entonces', ['ir a x: 0 y: 0']]]]],
  ]);
  assert.deepEqual(scripts('si-no'), [[
    flag, ['por siempre', [['si ¿tocando Cangrejo ▾ ? entonces', ['decir ¡Ay! durante 1 segundos'], ['mover 5 pasos']]]],
  ]]);
  assert.deepEqual(scripts('mensajes'), [
    [flag, 'decir ¡Hola! durante 2 segundos', 'enviar mensaje1 ▾'],
    ['al recibir mensaje1 ▾', 'decir ¡Hola, gato! durante 2 segundos'],
  ]);
});

test('scriptAt sends «si no» blocks to the second mouth and keeps the conditions out of the block list', () => {
  const ifElse: ScriptBlock = {
    id: 'if', shape: 'c-else', category: 'control', parts: ['si', { hex: '' }, 'entonces'],
    condition: { id: 'c', shape: 'boolean', category: 'sensing', parts: ['¿tocando', { input: 'borde ▾' }, '?'] },
  };
  const yes: ScriptBlock = { id: 'yes', shape: 'stack', category: 'looks', parts: ['siguiente disfraz'], inside: 'if' };
  const no: ScriptBlock = { id: 'no', shape: 'stack', category: 'motion', parts: ['mover', { input: '10' }, 'pasos'], inside: 'if', branch: 'else' };
  const nodes = scriptAt([{ add: [ifElse, yes, no] }], 0);
  assert.deepEqual(nodes[0].children.map((n) => n.block.id), ['yes']);
  assert.deepEqual(nodes[0].otherwise!.map((n) => n.block.id), ['no']);
  assert.deepEqual(flattenScript(nodes).map((b) => b.id), ['if', 'yes', 'no']);
  assert.deepEqual(scriptBlocks(nodes).map((b) => b.id), ['if', 'c', 'yes', 'no']);
  assert.equal(blockText(ifElse), 'si ¿tocando borde ▾ ? entonces');
  assert.equal(blockText({ parts: ['si', { hex: '' }, 'entonces'] }), 'si … entonces');
  // Without «si no» blocks, nodes keep their old shape.
  assert.equal('otherwise' in scriptAt([{ add: [{ ...ifElse, condition: undefined }, yes] }], 0)[0], false);
});

test('each recipe stage uses official assets and only points at sprites it has', () => {
  for (const s of structures) {
    const kinds = s.stage.assets.map((id) => assetById(id).kind);
    const sprites = kinds.filter((k) => k === 'sprite').length;
    const backdrops = kinds.filter((k) => k === 'backdrop').length;
    const view = s.stage.view;
    assert.ok(sprites > 0 && view.label && view.see, s.id);
    for (const b of view.bubbles ?? []) assert.ok(b.sprite >= 0 && b.sprite < sprites && b.text, `${s.id}: bubble`);
    if (view.appear !== undefined) assert.ok(view.appear < sprites, `${s.id}: appear`);
    if (view.scene === 'backdrop') assert.ok(backdrops >= 2, `${s.id}: switching needs two backdrops`);
  }
});

test('a structure is learned when any of its lessons has at least one star', () => {
  const repetir = byId.get('repetir')!.lessons;
  assert.equal(isStructureLearned(repetir, {}), false);
  assert.equal(isStructureLearned(repetir, { 'otra-vez': 0 }), false);
  assert.equal(isStructureLearned(repetir, { 'otra-vez': 1 }), true);
  // A star in a later lesson that uses it is enough.
  assert.equal(isStructureLearned(repetir, { 'crece-y-encoge': 1 }), true);
  assert.equal(isStructureLearned(repetir, { 'para-siempre': 3 }), false);
  // Corrupt storage counts as no progress.
  assert.equal(isStructureLearned(repetir, parseProgress('not json')), false);
  assert.equal(isStructureLearned(repetir, parseProgress('{"otra-vez":"x"}')), false);
  assert.equal(isStructureLearned(repetir, parseProgress('[1,2]')), false);
});

test('ladder states: learned, the next one (first not learned) and locked', () => {
  const none = structureStates(structures, {});
  assert.equal(none.learned, 0);
  assert.equal(none.nextId, 'secuencia');
  assert.deepEqual(Object.values(none.states), ['next', ...Array(11).fill('locked')]);

  // One star only in a later lesson (Contrarreloj): its structures are learned, the first rung is still next.
  const later = structureStates(structures, { contrarreloj: 1 });
  assert.deepEqual(ids.filter((id) => later.states[id] === 'learned'), ['hasta', 'cuenta-atras']);
  assert.equal(later.learned, 2);
  assert.equal(later.nextId, 'secuencia');
  assert.equal(later.states.secuencia, 'next');

  const some = structureStates(structures, { 'gira-y-vuelve': 2, 'otra-vez': 1 });
  assert.equal(some.nextId, 'por-siempre');
  assert.deepEqual([some.states.secuencia, some.states.repetir, some.states['por-siempre'], some.states.si],
    ['learned', 'learned', 'next', 'locked']);

  const corrupt = structureStates(structures, parseProgress('{"gira-y-vuelve":'));
  assert.deepEqual(corrupt, none);

  const all = structureStates(structures, Object.fromEntries(ordered.map((l) => [l.id, 3])));
  assert.equal(all.learned, 12);
  assert.equal(all.nextId, null);
});

test('state labels and where it is learned read like the artboard', () => {
  assert.equal(stateLabel('learned', true), '✓ Aprendida');
  assert.equal(stateLabel('next', true), '👉 La siguiente');
  assert.equal(stateLabel('next', false), '👉 Empieza aquí');
  assert.equal(stateLabel('locked', true), '🔒 Aún no');
  assert.equal(whereText({ title: 'No toques el borde', pathTitle: 'Juegos' }), 'La aprenderás en «No toques el borde» (Juegos).');
});

test('the recipe shown first: the one in the URL hash, else the last learned one, else the first', () => {
  assert.equal(startStructureId('#clones', structures, {}), 'clones');
  assert.equal(startStructureId('#no-existe', structures, {}), 'secuencia');
  assert.equal(startStructureId('', structures, {}), 'secuencia');
  assert.equal(startStructureId('', structures, { 'otra-vez': 1, 'gira-y-vuelve': 1 }), 'repetir');
  assert.equal(startStructureId('#si', structures, { 'otra-vez': 1 }), 'si');
});
