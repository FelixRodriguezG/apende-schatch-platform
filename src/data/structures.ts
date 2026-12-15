/**
 * Logic structures (/estructuras/, artboard design/estructuras/01-escalera-recetas):
 * the 12 structures of odd/tasks/aprende-scratch.md L30, from easy to hard.
 * Each one is a «receta»: an example script drawn with real Scratch blocks
 * (guide block format, ./lessons.ts), a stage scene with official Scratch
 * assets (./assets.ts), the earlier structures it is made with, the lessons
 * that use it (learning order; the first is where it is learned) and its
 * block cards (/fichas/#<id>, ./blocks.ts).
 * Ids are stable: /estructuras/#<id> links point at them.
 */
import {
  backdropBlock, broadcastBlock, flagBlock, gotoBlock, moveBlock, receiveBlock, repeatBlock, sayBlock, waitBlock,
  type ScriptBlock, type StageView,
} from './lessons.ts';

export type Family = 'orden' | 'bucles' | 'decisiones' | 'numeros' | 'poderes';

/** Groups shown in the recipe tag: "Peldaño 2 de 12 · 🔁 Bucles". */
export const families: Record<Family, { icon: string; name: string }> = {
  orden: { icon: '👣', name: 'En orden' },
  bucles: { icon: '🔁', name: 'Bucles' },
  decisiones: { icon: '🤔', name: 'Decisiones' },
  numeros: { icon: '🔢', name: 'Números' },
  poderes: { icon: '🚀', name: 'Superpoderes' },
};

export interface StructureScript {
  /** Official sprite (./assets.ts id) the script belongs to. */
  sprite: string;
  /** Blocks top to bottom; `inside` nests them in C-blocks, `condition` fills a hexagon slot. */
  blocks: ScriptBlock[];
}

export interface Structure {
  id: string;
  icon: string;
  /** Name on the ladder rung. */
  short: string;
  /** Child-friendly title of the recipe. */
  name: string;
  /** "En Scratch: …" */
  tech: string;
  family: Family;
  /** One-line everyday comparison. */
  analogy: string;
  /** What the 🔊 button reads (and the Scratch Cat shows written). */
  speak: string;
  scripts: StructureScript[];
  /** Stage scene of the finished example (src/components/LessonStage.astro). */
  stage: { assets: string[]; view: StageView };
  /** Ids of the earlier structures it is made with ("Se hace con"). */
  uses: string[];
  /** Lessons that use it, in learning order: the first one is where it is learned. */
  lessons: string[];
  /** Block cards (/fichas/#<id>) of its blocks. */
  cards: string[];
}

const flag = flagBlock;
const inside = (block: ScriptBlock, parent: string, branch?: 'else'): ScriptBlock =>
  ({ ...block, inside: parent, ...(branch ? { branch } : {}) });
const touching = (what: string): ScriptBlock =>
  ({ id: 'touching', shape: 'boolean', category: 'sensing', parts: ['¿tocando', { input: `${what} ▾` }, '?'] });
const forever = (id = 'forever'): ScriptBlock => ({ id, shape: 'c-block', category: 'control', parts: ['por siempre'] });
const ifThen = (id: string, condition: ScriptBlock): ScriptBlock =>
  ({ id, shape: 'c-block', category: 'control', parts: ['si', { hex: '' }, 'entonces'], condition });
const setVar = (variable: string, value: string): ScriptBlock =>
  ({ id: 'set', shape: 'stack', category: 'variables', parts: ['dar a', { input: `${variable} ▾` }, 'el valor', { input: value }] });
const addTo = (variable: string, by: string): ScriptBlock =>
  ({ id: 'add', shape: 'stack', category: 'variables', parts: ['sumar a', { input: `${variable} ▾` }, { input: by }] });
const randomSpot: ScriptBlock =
  { id: 'random', shape: 'stack', category: 'motion', parts: ['ir a', { input: 'posición aleatoria ▾' }] };

export const structures: Structure[] = [
  {
    id: 'secuencia', icon: '👣', short: 'Secuencia', name: 'Uno detrás de otro', tech: 'secuencia', family: 'orden',
    analogy: '🧦 Como vestirte: primero los calcetines, luego los zapatos.',
    speak: 'Uno detrás de otro. Scratch hace los bloques en orden, de arriba abajo. ' +
      'Como vestirte: primero los calcetines y luego los zapatos.',
    scripts: [{
      sprite: 'gato',
      blocks: [
        flag, moveBlock('move', '10'),
        { id: 'turn', shape: 'stack', category: 'motion', parts: ['girar', { icon: '↻', name: 'a la derecha' }, { input: '15' }, 'grados'] },
        gotoBlock('0', '0'),
      ],
    }],
    stage: {
      assets: ['gato'],
      view: {
        scene: 'return', badge: '1 👣 2 ↻ 3 🎯', label: 'El gato anda, después gira y después vuelve al centro',
        see: 'Pulsas 🏁: anda, gira y vuelve al centro. ¡En orden!',
      },
    },
    uses: [],
    lessons: ['gira-y-vuelve', 'teclas-magicas'],
    cards: ['flag', 'move', 'turn', 'goto'],
  },
  {
    id: 'repetir', icon: '🔁', short: 'Repetir', name: 'Bucle: repetir', tech: 'repetir 10', family: 'bucles',
    analogy: '🪥 Como lavarte los dientes: arriba, abajo, arriba, abajo…',
    speak: 'Bucle: repetir. Lo que metes dentro se hace muchas veces. ' +
      'Como lavarte los dientes: arriba, abajo, arriba, abajo.',
    scripts: [{ sprite: 'gato', blocks: [flag, repeatBlock('10'), moveBlock('move', '10', 'repeat')] }],
    stage: {
      assets: ['gato'],
      view: { scene: 'hop', badge: '🔁 × 10', label: 'El gato avanza diez veces seguidas', see: 'Anda 10 veces seguidas y se para.' },
    },
    uses: ['secuencia'],
    lessons: ['otra-vez', 'espera-un-poco', 'el-gato-baila', 'crece-y-encoge'],
    cards: ['repeat', 'move'],
  },
  {
    id: 'por-siempre', icon: '♾️', short: 'Por siempre', name: 'Bucle sin fin: por siempre', tech: 'por siempre',
    family: 'bucles',
    analogy: '❤️ Como tu corazón: late y late sin parar.',
    speak: 'Bucle sin fin: por siempre. Lo de dentro se repite y nunca para, hasta que pulsas el botón rojo. ' +
      'Como tu corazón: late y late sin parar.',
    scripts: [{
      sprite: 'gato',
      blocks: [
        flag, forever(), moveBlock('move', '10', 'forever'),
        { id: 'bounce', shape: 'stack', category: 'motion', parts: ['rebotar si toca un borde'], inside: 'forever' },
      ],
    }],
    stage: {
      assets: ['gato'],
      view: {
        scene: 'bounce', badge: '♾️ sin parar', label: 'El gato va de un borde al otro sin parar',
        see: 'Anda y rebota… ¡nunca para! Lo paras con 🛑.',
      },
    },
    uses: ['repetir'],
    lessons: ['para-siempre'],
    cards: ['forever', 'move', 'bounce'],
  },
  {
    id: 'si', icon: '🤔', short: 'Si… entonces', name: 'Decidir: si… entonces', tech: 'si … entonces', family: 'decisiones',
    analogy: '☔ Si llueve, entonces coges el paraguas.',
    speak: 'Decidir: si, entonces. Scratch hace una pregunta. Si la respuesta es sí, hace lo de dentro. ' +
      'Si llueve, entonces coges el paraguas.',
    scripts: [{
      sprite: 'gato',
      blocks: [
        { id: 'key', shape: 'hat', category: 'events', parts: ['al presionar tecla', { input: 'espacio ▾' }] },
        ifThen('if', touching('borde')), inside(gotoBlock('0', '0'), 'if'),
      ],
    }],
    stage: {
      assets: ['gato'],
      view: {
        scene: 'return', badge: '¿borde? ✅ ➜ 🎯', label: 'Si el gato toca el borde, vuelve al centro',
        see: 'Pulsas espacio: si toca el borde, vuelve al centro. Si no, nada.',
      },
    },
    uses: ['secuencia'],
    lessons: ['no-toques-el-borde', 'atrapa-al-raton', 'atrapa-la-manzana', 'laberinto'],
    cards: ['if', 'touching', 'goto', 'key'],
  },
  {
    id: 'vigilar', icon: '🎮', short: 'Vigilar', name: 'Vigilar: por siempre + si', tech: 'el truco de los juegos',
    family: 'decisiones',
    analogy: '🧤 Como un portero: mira, mira, mira… y si viene la pelota, ¡salta!',
    speak: 'Vigilar: por siempre más si. Es el truco de los juegos: Scratch mira todo el rato y, si pasa algo, reacciona. ' +
      'Como un portero: mira, mira, y si viene la pelota, salta.',
    scripts: [{
      sprite: 'gato',
      blocks: [
        flag, forever(), moveBlock('move', '10', 'forever'),
        inside(ifThen('if', touching('borde')), 'forever'), inside(gotoBlock('0', '0'), 'if'),
      ],
    }],
    stage: {
      assets: ['gato'],
      view: {
        scene: 'walk', badge: '👀 ¿borde? ✅ ➜ 🎯', label: 'El gato anda sin parar y, si toca el borde, vuelve al centro',
        see: 'Anda sin parar y mira todo el rato: si toca el borde, ¡al centro!',
      },
    },
    uses: ['por-siempre', 'si'],
    lessons: ['no-toques-el-borde', 'atrapa-al-raton', 'atrapa-la-manzana', 'laberinto', 'pong'],
    cards: ['forever', 'if', 'touching', 'move', 'goto'],
  },
  {
    id: 'si-no', icon: '🔀', short: 'Si… si no', name: 'Elegir entre dos: si… si no', tech: 'si … si no',
    family: 'decisiones',
    analogy: '🏖️ Si hace sol, a la playa; si no, al cine.',
    speak: 'Elegir entre dos: si, si no. Si la respuesta es sí, hace lo de arriba. Si no, hace lo de abajo. ' +
      'Si hace sol, a la playa; si no, al cine.',
    scripts: [{
      sprite: 'pez',
      blocks: [
        flag, forever(),
        {
          id: 'ifelse', shape: 'c-else', category: 'control', parts: ['si', { hex: '' }, 'entonces'],
          condition: touching('Cangrejo'), inside: 'forever',
        },
        inside(sayBlock('say', '¡Ay!', '1'), 'ifelse'),
        inside(moveBlock('move', '5'), 'ifelse', 'else'),
      ],
    }],
    stage: {
      assets: ['pez', 'cangrejo'],
      view: {
        scene: 'still', badge: '✅ «¡Ay!» · ❌ nada', bubbles: [{ sprite: 0, text: '¡Ay!' }],
        label: 'El pez toca el cangrejo y dice ¡Ay!; si no lo toca, sigue nadando',
        see: 'Si toca el cangrejo dice «¡Ay!»; si no, sigue nadando.',
      },
    },
    uses: ['vigilar'],
    lessons: ['pez-hambriento', 'quiz'],
    cards: ['ifelse', 'touching', 'say', 'move', 'forever'],
  },
  {
    id: 'hasta', icon: '⏳', short: 'Hasta que', name: 'Hasta que…: repetir hasta', tech: 'repetir hasta · esperar hasta',
    family: 'bucles',
    analogy: '🚌 Como esperar el autobús: esperas hasta que llega.',
    speak: 'Hasta que. Repite, o espera, hasta que pasa algo. Como esperar el autobús: esperas hasta que llega.',
    scripts: [{
      sprite: 'manzana',
      blocks: [
        flag,
        {
          id: 'until', shape: 'c-block', category: 'control', parts: ['repetir hasta que', { hex: '' }],
          condition: touching('Cuenco'),
        },
        { id: 'fall', shape: 'stack', category: 'motion', parts: ['cambiar y por', { input: '-5' }], inside: 'until' },
        sayBlock('say', '¡Ñam!', '1'),
      ],
    }],
    stage: {
      assets: ['manzana', 'cuenco'],
      view: {
        scene: 'still', badge: '⬇ hasta el cuenco', bubbles: [{ sprite: 0, text: '¡Ñam!' }],
        label: 'La manzana cae hasta tocar el cuenco y dice ¡Ñam!',
        see: 'La manzana cae y cae… hasta que toca el cuenco: «¡Ñam!».',
      },
    },
    uses: ['repetir', 'si'],
    lessons: ['salta-la-roca', 'contrarreloj'],
    cards: ['repeatuntil', 'waituntil', 'touching', 'changey', 'say'],
  },
  {
    id: 'contador', icon: '🔢', short: 'Contar', name: 'Contar: variable + sumar', tech: 'variable', family: 'numeros',
    analogy: '✋ Como contar con los dedos cada globo que explotas.',
    speak: 'Contar: variable más sumar. Una variable es una cajita que guarda un número. ' +
      'Cada vez que pasa algo, le sumas uno. Como contar con los dedos cada globo que explotas.',
    scripts: [
      { sprite: 'globo', blocks: [flag, setVar('puntos', '0')] },
      {
        sprite: 'globo',
        blocks: [
          { id: 'clickme', shape: 'hat', category: 'events', parts: ['al hacer clic en este objeto'] },
          addTo('puntos', '1'), randomSpot,
        ],
      },
    ],
    stage: {
      assets: ['globo'],
      view: {
        scene: 'still', appear: 0, badge: '🏆 puntos + 1', label: 'Pinchas el globo: puntos suma 1 y el globo aparece en otro sitio',
        see: 'Cada globo que pinchas: ¡puntos + 1! Y el globo salta a otro sitio.',
      },
    },
    uses: ['secuencia'],
    lessons: ['explota-globos', 'atrapa-la-manzana-pro', 'pong', 'quiz', 'snake'],
    cards: ['setvar', 'score', 'clickme', 'random'],
  },
  {
    id: 'cuenta-atras', icon: '⏱️', short: 'Cuenta atrás', name: 'Cuenta atrás: temporizador', tech: 'variable tiempo',
    family: 'numeros',
    analogy: '⏲️ Como el reloj del horno: 30, 29, 28… ¡ding!',
    speak: 'Cuenta atrás: temporizador. Una variable tiempo empieza en 30 y cada segundo baja uno. ' +
      'Al llegar a cero, se acaba. Como el reloj del horno.',
    scripts: [{
      sprite: 'manzana',
      blocks: [
        flag, setVar('tiempo', '30'), repeatBlock('30'),
        inside(waitBlock('wait', '1'), 'repeat'), inside(addTo('tiempo', '-1'), 'repeat'),
        { id: 'stop', shape: 'cap', category: 'control', parts: ['detener', { input: 'todos ▾' }] },
      ],
    }],
    stage: {
      assets: ['manzana', 'cuenco'],
      view: {
        scene: 'still', badge: '⏲️ 30, 29, 28… 🛑', label: 'El tiempo baja de 30 a 0 y el juego se para',
        see: 'El tiempo baja de 30 a 0… y el juego se para.',
      },
    },
    uses: ['repetir', 'contador'],
    lessons: ['contrarreloj', 'atrapa-la-manzana-pro', 'vuela-el-loro'],
    cards: ['setvar', 'score', 'repeat', 'wait', 'stop'],
  },
  {
    id: 'mensajes', icon: '📨', short: 'Mensajes', name: 'Avisar: enviar y recibir', tech: 'mensajes', family: 'poderes',
    analogy: '🔔 Como un timbre: uno llama y el otro abre.',
    speak: 'Avisar: enviar y recibir. Un objeto envía un mensaje y el otro, al recibirlo, hace su parte. ' +
      'Como un timbre: uno llama y el otro abre.',
    scripts: [
      { sprite: 'gato', blocks: [flag, sayBlock('say', '¡Hola!'), broadcastBlock] },
      { sprite: 'loro', blocks: [receiveBlock, sayBlock('say', '¡Hola, gato!')] },
    ],
    stage: {
      assets: ['gato', 'loro'],
      view: {
        scene: 'still', badge: '📨 mensaje1', bubbles: [{ sprite: 0, text: '¡Hola!' }, { sprite: 1, text: '¡Hola, gato!' }],
        label: 'El gato dice hola y envía un mensaje; el loro lo recibe y contesta',
        see: 'El gato saluda y avisa; el loro recibe el aviso y contesta.',
      },
    },
    uses: ['secuencia'],
    lessons: ['mi-primer-cuento', 'felicitacion-navidad', 'laberinto-niveles'],
    cards: ['broadcast', 'receive', 'say'],
  },
  {
    id: 'clones', icon: '✨', short: 'Clones', name: 'Copias: clones', tech: 'clones', family: 'poderes',
    analogy: '🖍️ Como un sello: un dibujo y muchas copias.',
    speak: 'Copias: clones. Un objeto puede hacer copias de sí mismo, y cada copia hace lo que dice «al comenzar como clon». ' +
      'Como un sello: un dibujo y muchas copias.',
    scripts: [
      {
        sprite: 'estrella',
        blocks: [
          flag, forever(),
          { id: 'clone', shape: 'stack', category: 'control', parts: ['crear clon de', { input: 'mí mismo ▾' }], inside: 'forever' },
          inside(waitBlock('wait', '1'), 'forever'),
        ],
      },
      {
        sprite: 'estrella',
        blocks: [
          { id: 'start', shape: 'hat', category: 'control', parts: ['al comenzar como clon'] },
          randomSpot, waitBlock('wait', '2'),
          { id: 'delete', shape: 'cap', category: 'control', parts: ['eliminar este clon'] },
        ],
      },
    ],
    stage: {
      assets: ['estrella', 'estrella', 'estrella'],
      view: {
        scene: 'still', appear: 2, badge: '1 ➜ ✨ muchas', label: 'Aparecen copias de la estrella en sitios distintos',
        see: 'Cada segundo sale una estrella nueva en otro sitio… y luego se va.',
      },
    },
    uses: ['por-siempre'],
    lessons: ['lluvia-de-estrellas', 'dino-corredor', 'naves', 'vuela-el-loro', 'snake'],
    cards: ['clone', 'clonestart', 'deleteclone', 'random', 'forever', 'wait'],
  },
  {
    id: 'mis-bloques', icon: '🪄', short: 'Mis bloques', name: 'Inventar un bloque: mis bloques', tech: 'mis bloques',
    family: 'poderes',
    analogy: '🍳 Como una receta con nombre: dices «tortilla» y ya sabes los pasos.',
    speak: 'Inventar un bloque: mis bloques. Juntas varios bloques y les pones un nombre. Luego usas ese nombre. ' +
      'Como una receta: dices tortilla y ya sabes todos los pasos.',
    scripts: [
      {
        sprite: 'murcielago',
        blocks: [
          { id: 'define', shape: 'hat', category: 'myblocks', parts: ['definir', { input: 'siguiente nivel' }] },
          backdropBlock('backdrop', 'Castle 1'), gotoBlock('-200', '0'),
        ],
      },
      {
        sprite: 'murcielago',
        blocks: [
          flag, forever(),
          inside(ifThen('if', {
            id: 'color', shape: 'boolean', category: 'sensing', parts: ['¿tocando el color', { icon: '🟦', name: 'azul' }, '?'],
          }), 'forever'),
          { id: 'next', shape: 'stack', category: 'myblocks', parts: ['siguiente nivel'], inside: 'if' },
        ],
      },
    ],
    stage: {
      assets: ['murcielago', 'bosque', 'castillo'],
      view: {
        scene: 'backdrop', badge: '🪄 siguiente nivel', label: 'El murciélago llega a la meta y el fondo cambia al nivel siguiente',
        see: 'Al tocar la meta azul, tu bloque «siguiente nivel» cambia el fondo y vuelve a empezar.',
      },
    },
    uses: ['secuencia', 'vigilar'],
    lessons: ['laberinto-niveles', 'vuela-el-loro'],
    cards: ['define', 'myblock', 'backdrop', 'goto', 'forever', 'if', 'touching-color'],
  },
];
