import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockCards } from '../src/data/blocks.ts';
import { paths } from '../src/data/paths.ts';
import type { Lesson } from '../src/data/lessons.ts';
import { lessonOrder } from '../src/lib/curriculum.ts';
import { cardsForBlock, resolveCards } from '../src/lib/blocks.ts';
import { blockText, scriptAt, type ScriptNode } from '../src/lib/script.ts';

const ordered = lessonOrder(paths);
const indexOf = new Map(ordered.map((lesson, i) => [lesson.id, i]));
const resolved = resolveCards(blockCards, paths);
const iniciacion = paths.find((p) => p.id === 'iniciacion')!;
const guided = ordered.filter((lesson) => lesson.guide);
const guideBlocks = (lesson: Lesson) => lesson.guide!.steps.flatMap((step) => step.add);

/** The finished script as words: C-blocks as [block, [inside…]]. */
const tree = (nodes: ScriptNode[]): unknown[] =>
  nodes.map((n) => (n.block.shape === 'c-block' ? [blockText(n.block), tree(n.children)] : blockText(n.block)));
const finalScript = (id: string) => {
  const steps = ordered.find((l) => l.id === id)!.guide!.steps;
  return tree(scriptAt(steps, steps.length - 1));
};

test('every Iniciación lesson has a guide with 3-5 steps and 3 star goals', () => {
  assert.deepEqual(
    iniciacion.lessons.map((l) => l.id),
    ['el-gato-camina', 'gira-y-vuelve', 'otra-vez', 'para-siempre', 'espera-un-poco', 'teclas-magicas'],
  );
  for (const lesson of iniciacion.lessons) {
    assert.ok(lesson.guide, `${lesson.id} has no guide`);
    const { steps, stars } = lesson.guide;
    assert.ok(steps.length >= 3 && steps.length <= 5, `${lesson.id}: ${steps.length} steps`);
    assert.equal(stars.length, 3, lesson.id);
    assert.ok(stars.every((goal) => goal.length > 0), lesson.id);
    assert.match(stars[2], /^Reto: /, lesson.id);
    steps.forEach((step, i) => {
      assert.ok(step.speak.startsWith(`Paso ${i + 1}. `), `${lesson.id} step ${i + 1}: «${step.speak}»`);
      assert.ok(step.title && step.tab.label && step.stage.label && step.stage.see, `${lesson.id} step ${i + 1}`);
    });
  }
});

test('every guide block is drawn like exactly one catalog card', () => {
  for (const lesson of guided) {
    for (const block of guideBlocks(lesson)) {
      const found = cardsForBlock(blockCards, block);
      assert.equal(found.length, 1, `${lesson.id}: «${blockText(block)}» maps to ${found.map((c) => c.id).join(', ') || 'nothing'}`);
      assert.equal(found[0].category, block.category, `${lesson.id}: «${blockText(block)}» category`);
    }
  }
  assert.deepEqual(cardsForBlock(blockCards, { shape: 'stack', parts: ['volar', { input: '10' }] }), []);
  // Input values may change; the words and the shape may not.
  assert.deepEqual(
    cardsForBlock(blockCards, { shape: 'stack', parts: ['mover', { input: '50' }, 'pasos'] }).map((c) => c.id),
    ['move'],
  );
});

test('a guide only uses blocks taught in its lesson or earlier', () => {
  for (const lesson of guided) {
    for (const block of guideBlocks(lesson)) {
      const [card] = cardsForBlock(blockCards, block);
      const first = resolved.find((c) => c.id === card.id)!.lesson.id;
      assert.ok(
        indexOf.get(first)! <= indexOf.get(lesson.id)!,
        `${lesson.id}: «${blockText(block)}» is first taught later, in ${first}`,
      );
    }
  }
});

test('each step marks the block it adds as new and "Busca en" names that block\'s Scratch category', () => {
  for (const lesson of guided) {
    lesson.guide!.steps.forEach((step, i) => {
      const where = `${lesson.id} step ${i + 1}`;
      if (step.add.length === 0) {
        assert.equal(step.newBlockId, undefined, where);
        assert.ok(!('category' in step.hint), `${where}: nothing to find in a category`);
        return;
      }
      const added = step.add.find((b) => b.id === step.newBlockId);
      assert.ok(added, `${where}: the new block is not one it adds`);
      assert.ok('category' in step.hint, `${where}: no "Busca en"`);
      const [card] = cardsForBlock(blockCards, added);
      assert.equal(step.hint.category, card.category, `${where}: «${blockText(added)}» is not in ${step.hint.category}`);
    });
  }
});

test('guide block ids are unique and blocks only go inside an earlier C-block', () => {
  for (const lesson of guided) {
    const seen = new Map<string, string>();
    for (const block of guideBlocks(lesson)) {
      assert.ok(!seen.has(block.id), `${lesson.id}: repeated id ${block.id}`);
      if (block.inside) assert.equal(seen.get(block.inside), 'c-block', `${lesson.id}: ${block.id} inside ${block.inside}`);
      seen.set(block.id, block.shape);
    }
  }
});

test('the finished Iniciación scripts do what each lesson promises', () => {
  const flag = 'al hacer clic en bandera verde';
  assert.deepEqual(finalScript('el-gato-camina'), [flag, 'mover 10 pasos', 'mover 10 pasos']);
  assert.deepEqual(finalScript('gira-y-vuelve'), [flag, 'ir a x: 0 y: 0', 'girar a la derecha 15 grados']);
  assert.deepEqual(finalScript('otra-vez'), [flag, 'ir a x: -150 y: 0', ['repetir 10', ['mover 10 pasos']]]);
  assert.deepEqual(finalScript('para-siempre'), [flag, ['por siempre', ['mover 10 pasos', 'rebotar si toca un borde']]]);
  assert.deepEqual(
    finalScript('espera-un-poco'),
    [flag, 'ir a x: -150 y: 0', ['repetir 5', ['mover 50 pasos', 'esperar 1 segundos']]],
  );
  const arrow = (key: string, direction: string) =>
    [`al presionar tecla flecha ${key} ▾`, `apuntar en dirección ${direction}`, 'mover 10 pasos'];
  assert.deepEqual(finalScript('teclas-magicas'), [
    ...arrow('derecha', '90'), ...arrow('izquierda', '-90'), ...arrow('arriba', '0'), ...arrow('abajo', '180'),
  ]);
});

test('Teclas mágicas teaches «apuntar en dirección» and every arrow key is a key card', () => {
  const teclas = iniciacion.lessons.find((l) => l.id === 'teclas-magicas')!;
  assert.ok(teclas.blocks.some((b) => b.label === 'apuntar en dirección 90'));
  assert.equal(resolved.find((c) => c.id === 'point-direction')!.lesson.id, 'teclas-magicas');
  const hats = guideBlocks(teclas).filter((b) => b.shape === 'hat');
  assert.equal(hats.length, 4);
  for (const hat of hats) assert.deepEqual(cardsForBlock(blockCards, hat).map((c) => c.id), ['key']);
});

test('the el-gato-baila guide keeps its 5 steps and scenes', () => {
  const baila = ordered.find((l) => l.id === 'el-gato-baila')!;
  assert.deepEqual(baila.guide!.steps.map((s) => s.stage.scene), ['still', 'still', 'blink', 'two-costumes', 'dance']);
});
