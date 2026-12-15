import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assetById } from '../src/data/assets.ts';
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
const animacion = paths.find((p) => p.id === 'animacion')!;
const juegos = paths.find((p) => p.id === 'juegos')!;
const guided = ordered.filter((lesson) => lesson.guide);
/** Every drawn block of a guide, the yes/no blocks sitting in hexagon slots included. */
const guideBlocks = (lesson: Lesson) =>
  lesson.guide!.steps.flatMap((step) => step.add.flatMap((block) => (block.condition ? [block, block.condition] : [block])));

/** The finished script as words: C-blocks as [block, [inside…]], «si … si no» as [block, [si…], 'si no', [si no…]]. */
const tree = (nodes: ScriptNode[]): unknown[] =>
  nodes.map((n) =>
    n.block.shape === 'c-block' ? [blockText(n.block), tree(n.children)]
    : n.block.shape === 'c-else' ? [blockText(n.block), tree(n.children), 'si no', tree(n.otherwise ?? [])]
    : blockText(n.block));
const finalScript = (id: string) => {
  const steps = ordered.find((l) => l.id === id)!.guide!.steps;
  return tree(scriptAt(steps, steps.length - 1));
};

/** The guide rules every lesson of a finished path follows. */
function assertGuides(lessons: Lesson[]) {
  for (const lesson of lessons) {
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
}

test('every Iniciación lesson has a guide with 3-5 steps and 3 star goals', () => {
  assert.deepEqual(
    iniciacion.lessons.map((l) => l.id),
    ['el-gato-camina', 'gira-y-vuelve', 'otra-vez', 'para-siempre', 'espera-un-poco', 'teclas-magicas'],
  );
  assertGuides(iniciacion.lessons);
});

test('every Animación lesson has a guide with 3-5 steps and 3 star goals', () => {
  assert.deepEqual(animacion.lessons.map((l) => l.id), [
    'el-gato-baila', 'hola', 'miau', 'piano-musical', 'crece-y-encoge', 'cambio-de-escenario',
    'mi-primer-cuento', 'felicitacion-navidad',
  ]);
  assertGuides(animacion.lessons);
});

test('every Juegos lesson has a guide with 3-5 steps and 3 star goals', () => {
  assert.deepEqual(juegos.lessons.map((l) => l.id), [
    'no-toques-el-borde', 'atrapa-al-raton', 'atrapa-la-manzana', 'explota-globos', 'salta-la-roca',
    'contrarreloj', 'pez-hambriento', 'laberinto',
  ]);
  assertGuides(juegos.lessons);
  // Each one is a mini game: its last step is the one where you play it.
  for (const lesson of juegos.lessons) {
    const steps = lesson.guide!.steps;
    const last = steps[steps.length - 1];
    assert.equal(last.tab.label, '¡A jugar!', lesson.id);
    assert.match(last.speak, /¡A jugar!/, lesson.id);
  }
});

test('yes/no blocks only sit in the hexagon slot of a block that has one', () => {
  for (const lesson of guided) {
    for (const block of lesson.guide!.steps.flatMap((step) => step.add)) {
      if (!block.condition) continue;
      assert.equal(block.condition.shape, 'boolean', `${lesson.id}: ${block.id} condition`);
      assert.ok(block.parts.some((p) => typeof p === 'object' && 'hex' in p), `${lesson.id}: ${block.id} has no slot`);
    }
  }
});

test('a guide teaches every block its lesson introduces', () => {
  for (const lesson of guided) {
    const drawn = new Set(guideBlocks(lesson).flatMap((block) => cardsForBlock(blockCards, block).map((c) => c.id)));
    for (const block of lesson.blocks.filter((b) => !b.introducedIn)) {
      const [card] = blockCards.filter((c) => c.labels.includes(block.label));
      assert.ok(drawn.has(card.id), `${lesson.id}: the guide never uses «${block.label}»`);
    }
  }
});

test('stage scenes only point at sprites and backdrops the lesson has', () => {
  for (const lesson of guided) {
    const kinds = lesson.assets.map((id) => assetById(id).kind);
    const sprites = kinds.filter((k) => k === 'sprite').length;
    const backdrops = kinds.filter((k) => k === 'backdrop').length;
    lesson.guide!.steps.forEach((step, i) => {
      const where = `${lesson.id} step ${i + 1}`;
      const view = step.stage;
      const spriteRefs = [
        ...(view.bubbles ?? []).map((b) => b.sprite), ...(view.hidden ?? []),
        ...(view.appear === undefined ? [] : [view.appear]), ...(view.focus === undefined ? [] : [view.focus]),
      ];
      for (const ref of spriteRefs) assert.ok(Number.isInteger(ref) && ref >= 0 && ref < sprites, `${where}: no sprite ${ref}`);
      for (const bubble of view.bubbles ?? []) {
        assert.ok(bubble.text.length > 0, where);
        assert.ok(!(view.hidden ?? []).includes(bubble.sprite), `${where}: a hidden sprite cannot talk`);
      }
      if (view.backdrop !== undefined) assert.ok(view.backdrop >= 0 && view.backdrop < backdrops, `${where}: no backdrop ${view.backdrop}`);
      if (view.scene === 'backdrop') assert.ok(backdrops >= 2, `${where}: switching needs two backdrops`);
      if (['sound', 'grow', 'pulse', 'color', 'jump'].includes(view.scene)) assert.ok(sprites > 0, `${where}: needs a sprite`);
      // A painted backdrop is drawn by the child: only for lessons without a library backdrop.
      if (view.painted) assert.equal(backdrops, 0, `${where}: painted backdrop and a library one`);
      // Variable monitors only show variables the guide gives a value with «dar a … el valor».
      const variables = guideBlocks(lesson)
        .filter((b) => b.parts[0] === 'dar a')
        .map((b) => (b.parts[1] as { input: string }).input.replace(' ▾', ''));
      for (const monitor of view.monitors ?? []) {
        assert.ok(variables.includes(monitor.name), `${where}: no variable ${monitor.name}`);
        assert.ok(monitor.value.length > 0, where);
      }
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
      if (block.inside) {
        const parent = seen.get(block.inside);
        // The «si no» mouth only exists in a «si … si no».
        if (block.branch === 'else') assert.equal(parent, 'c-else', `${lesson.id}: ${block.id} in the «si no» of ${block.inside}`);
        else assert.ok(parent === 'c-block' || parent === 'c-else', `${lesson.id}: ${block.id} inside ${block.inside}`);
      } else assert.equal(block.branch, undefined, `${lesson.id}: ${block.id} has a branch but no C-block`);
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

test('the finished Animación scripts do what each lesson promises', () => {
  const flag = 'al hacer clic en bandera verde';
  assert.deepEqual(finalScript('hola'), [
    flag, 'decir ¡Hola, loro! durante 2 segundos',
    flag, 'esperar 2 segundos', 'decir ¡Hola, gato! durante 2 segundos', 'pensar Mmm… ¿jugamos?',
  ]);
  assert.deepEqual(finalScript('miau'), [
    flag, ['repetir 3', ['tocar sonido Miau ▾ hasta que termine']],
    flag, 'esperar 3 segundos', 'iniciar sonido Dog1 ▾', 'decir ¡Guau! durante 1 segundos',
  ]);
  const key = (letter: string, note: string) =>
    [`al presionar tecla ${letter} ▾`, `tocar nota ${note} durante 0.25 pulsos`];
  assert.deepEqual(finalScript('piano-musical'), [
    flag, 'fijar instrumento a (1) Piano ▾',
    ...key('a', '60'), ...key('s', '62'), ...key('d', '64'), ...key('f', '65'), ...key('g', '67'),
  ]);
  assert.deepEqual(finalScript('crece-y-encoge'), [
    flag, 'fijar tamaño al 100 %',
    ['repetir 10', ['cambiar tamaño por 10']],
    ['repetir 10', ['cambiar tamaño por -10', 'cambiar efecto color ▾ por 25']],
  ]);
  assert.deepEqual(finalScript('cambio-de-escenario'), [
    flag, 'cambiar fondo a Forest ▾', 'esperar 2 segundos', 'cambiar fondo a Beach Malibu ▾',
  ]);
  assert.deepEqual(finalScript('mi-primer-cuento'), [
    flag, 'cambiar fondo a Jungle ▾', 'decir ¡Hola, loro! ¿Vamos al castillo? durante 2 segundos', 'enviar mensaje1 ▾',
    'al recibir mensaje1 ▾', 'cambiar fondo a Castle 1 ▾', 'decir ¡Ya estamos en el castillo! durante 2 segundos',
  ]);
  assert.deepEqual(finalScript('felicitacion-navidad'), [
    flag, 'decir ¡Feliz Navidad, mamá y papá! durante 2 segundos', 'enviar mensaje1 ▾',
    flag, 'esconder',
    'al recibir mensaje1 ▾', 'mostrar', 'iniciar sonido Bell Toll ▾',
  ]);
});

test('the Animación guides explain the editor steps they need', () => {
  const speech = (id: string) => ordered.find((l) => l.id === id)!.guide!.steps.map((s) => s.speak);
  // The Música blocks only show up after adding the extension: the step that first uses one says how.
  const piano = ordered.find((l) => l.id === 'piano-musical')!.guide!.steps;
  const firstMusic = piano.findIndex((step) => step.add.some((b) => b.category === 'music'));
  assert.match(piano[firstMusic].speak, /«Añadir extensión» y elige Música/);
  assert.deepEqual(piano[firstMusic].hint, { category: 'music' });
  assert.match(speech('cambio-de-escenario')[0], /«Elige un fondo».*Forest.*Beach Malibu/);
  assert.match(speech('mi-primer-cuento')[0], /Jungle.*Castle 1.*Parrot/);
  // The card is his: one step asks for his own message and family names, the last one shows it.
  const card = speech('felicitacion-navidad');
  assert.match(card[0], /Winter.*Snowman.*Reindeer.*Gift/);
  assert.ok(card.some((text) => /tu mensaje/.test(text) && /nombres de tu familia/.test(text)), 'no step asks for names');
  assert.match(card[card.length - 1], /pantalla completa/);
});

test('the finished Juegos scripts are the mini games each lesson promises', () => {
  const flag = 'al hacer clic en bandera verde';
  const arrow = (key: string, direction: string) => [`al presionar tecla flecha ${key} ▾`, `apuntar en dirección ${direction}`];
  const walk = (key: string, direction: string) => [...arrow(key, direction), 'mover 5 pasos'];
  // Gato: walks on its own; the arrows steer it; touching the border sends it back to the centre.
  assert.deepEqual(finalScript('no-toques-el-borde'), [
    flag, 'ir a x: 0 y: 0',
    ['por siempre', ['mover 3 pasos', ['si ¿tocando borde ▾ ? entonces', ['decir ¡Uy! durante 1 segundos', 'ir a x: 0 y: 0']]]],
    ...arrow('derecha', '90'), ...arrow('izquierda', '-90'), ...arrow('arriba', '0'), ...arrow('abajo', '180'),
  ]);
  // Gato: chases the mouse pointer; when it catches it, «¡Te pillé!» and back to the centre.
  assert.deepEqual(finalScript('atrapa-al-raton'), [
    flag,
    ['por siempre', [
      'apuntar hacia puntero del ratón ▾', 'mover 4 pasos',
      ['si ¿tocando puntero del ratón ▾ ? entonces', ['decir ¡Te pillé! durante 1 segundos', 'ir a x: 0 y: 0']],
    ]],
  ]);
  // Cuenco follows the mouse; Manzana jumps somewhere else every time the bowl catches it.
  assert.deepEqual(finalScript('atrapa-la-manzana'), [
    flag, ['por siempre', ['ir a puntero del ratón ▾']],
    flag, 'ir a posición aleatoria ▾',
    ['por siempre', [['si ¿tocando Cuenco ▾ ? entonces', ['decir ¡Ñam! durante 1 segundos', 'ir a posición aleatoria ▾']]]],
  ]);
  // Globo: jumps every second; each click is a point.
  assert.deepEqual(finalScript('explota-globos'), [
    flag, 'dar a puntos ▾ el valor 0', ['por siempre', ['ir a posición aleatoria ▾', 'esperar 1 segundos']],
    'al hacer clic en este objeto', 'sumar a puntos ▾ 1', 'iniciar sonido Pop ▾', 'ir a posición aleatoria ▾',
  ]);
  // Gato jumps with space; Rocas roll until they touch the cat.
  assert.deepEqual(finalScript('salta-la-roca'), [
    flag, 'ir a x: 0 y: -100',
    'al presionar tecla espacio ▾', ['repetir 15', ['cambiar y por 10']], ['repetir 15', ['cambiar y por -10']],
    flag, 'fijar tamaño al 50 %', 'ir a x: 200 y: -150',
    ['repetir hasta que ¿tocando Gato ▾ ?', ['mover 6 pasos', 'rebotar si toca un borde']], 'decir ¡Pum! durante 2 segundos',
  ]);
  // Atrapa la manzana with «puntos» and a 30 second «tiempo» that stops everything.
  assert.deepEqual(finalScript('contrarreloj'), [
    flag, ['por siempre', ['ir a puntero del ratón ▾']],
    flag, 'dar a puntos ▾ el valor 0',
    ['por siempre', ['ir a posición aleatoria ▾', 'esperar hasta que ¿tocando Cuenco ▾ ?', 'sumar a puntos ▾ 1']],
    flag, 'dar a tiempo ▾ el valor 30', ['repetir 30', ['esperar 1 segundos', 'sumar a tiempo ▾ -1']], 'detener todos ▾',
  ]);
  // Cangrejo chases Pez; Pez eats (puntos) unless the crab touches it.
  assert.deepEqual(finalScript('pez-hambriento'), [
    flag, 'ir a x: 150 y: -100', ['por siempre', ['apuntar hacia Pez ▾', 'mover 2 pasos']],
    flag, 'dar a puntos ▾ el valor 0',
    ['por siempre', [
      'apuntar hacia puntero del ratón ▾', 'mover 4 pasos',
      ['si ¿tocando Cangrejo ▾ ? entonces', ['decir ¡Ay! durante 1 segundos', 'dar a puntos ▾ el valor 0', 'ir a x: -150 y: 0'],
        'si no', ['sumar a puntos ▾ 1']],
    ]],
  ]);
  // Murciélago: blue walls send it back to the start; the green goal wins and stops the game.
  assert.deepEqual(finalScript('laberinto'), [
    flag, 'fijar tamaño al 40 %', 'ir a x: -190 y: -130',
    ['por siempre', [
      ['si ¿tocando el color azul ? entonces', ['ir a x: -190 y: -130']],
      ['si ¿tocando el color verde ? entonces', ['decir ¡He ganado! durante 2 segundos', 'detener todos ▾']],
    ]],
    ...walk('derecha', '90'), ...walk('izquierda', '-90'), ...walk('arriba', '0'), ...walk('abajo', '180'),
  ]);
});

test('the Juegos guides explain the editor steps they need', () => {
  const guide = (id: string) => juegos.lessons.find((l) => l.id === id)!;
  const speech = (id: string) => guide(id).guide!.steps.map((s) => s.speak);
  for (const lesson of juegos.lessons) {
    const said = speech(lesson.id);
    const sprites = lesson.assets.map(assetById).filter((a) => a.kind === 'sprite');
    // Every library sprite (the cat is already there) is added with «Elige un objeto» and named in Spanish.
    for (const sprite of sprites.filter((s) => s.id !== 'gato')) {
      assert.ok(
        said.some((t) => t.includes('«Elige un objeto»') && t.includes(sprite.library.name) && t.includes(sprite.name)),
        `${lesson.id}: no step adds ${sprite.library.name} as ${sprite.name}`,
      );
    }
    // A sprite picked in a block menu («¿tocando Cuenco?») has that name in Scratch: a step renames it in «Objeto».
    const menus = guideBlocks(lesson).flatMap((b) => b.parts.flatMap((p) => (typeof p === 'object' && 'input' in p ? [p.input.replace(' ▾', '')] : [])));
    for (const sprite of sprites.filter((s) => menus.includes(s.name))) {
      assert.ok(said.some((t) => t.includes('«Objeto»') && t.includes(sprite.name)), `${lesson.id}: ${sprite.name} is never named`);
    }
    // With two sprites, every step that starts a script says whose script it is.
    if (sprites.length > 1) {
      lesson.guide!.steps.forEach((step, i) => {
        if (!step.add.some((b) => b.shape === 'hat')) return;
        const text = step.speak.toLowerCase();
        assert.ok(sprites.some((s) => text.includes(s.name.toLowerCase())), `${lesson.id} step ${i + 1}: whose script?`);
      });
    }
    // The first step that uses a variable says how to create it.
    const steps = lesson.guide!.steps;
    const variables = new Set(steps.flatMap((s) => s.add).filter((b) => b.category === 'variables')
      .map((b) => (b.parts[1] as { input: string }).input.replace(' ▾', '')));
    for (const variable of variables) {
      const first = steps.find((s) => s.add.some((b) => b.category === 'variables' && blockText(b).includes(variable)))!;
      assert.match(first.speak, /«Crear una variable»/, `${lesson.id}: how to create ${variable}`);
      assert.ok(first.speak.includes(variable), `${lesson.id}: create ${variable}`);
    }
  }
  assert.deepEqual(['explota-globos', 'contrarreloj', 'pez-hambriento'].map((id) => speech(id).some((t) => /«Crear una variable»/.test(t))), [true, true, true]);
  // Laberinto: paint the maze backdrop first, then pick its colours with the colour picker.
  const maze = speech('laberinto');
  assert.match(maze[0], /«Escenario».*«Fondos».*«Rectángulo».*azul.*verde/);
  assert.deepEqual(guide('laberinto').guide!.steps[0].add, []);
  const steps = guide('laberinto').guide!.steps;
  const firstColour = steps.findIndex((s) => s.add.some((b) => b.condition?.parts[0] === '¿tocando el color'));
  assert.match(steps[firstColour].speak, /cuentagotas/);
  // The renamed cat of Salta la roca: the rocks ask «¿tocando Gato?».
  assert.ok(speech('salta-la-roca').some((t) => t.includes('«Objeto»') && t.includes('Gato')));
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
