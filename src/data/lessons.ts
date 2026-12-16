/**
 * Curriculum (odd/tasks/aprende-scratch.md, L29 and L40): the lessons of each path,
 * in order. Each lesson builds on the ones before it; `introducedIn` and
 * `reuses` point back to earlier lessons. Map positions are computed from the
 * order (src/lib/map.ts); Scratch sprites and backdrops come from ./assets.ts.
 */
export type BlockCategory =
  | 'motion' | 'looks' | 'sound' | 'events' | 'control'
  | 'sensing' | 'operators' | 'variables' | 'myblocks'
  /** Scratch extension «Música» (added with the extensions button). */
  | 'music';

/** Spanish names of the Scratch categories, as the editor shows them. */
export const categoryNames: Record<BlockCategory, string> = {
  motion: 'Movimiento', looks: 'Apariencia', sound: 'Sonido', events: 'Eventos', control: 'Control',
  sensing: 'Sensores', operators: 'Operadores', variables: 'Variables', myblocks: 'Mis bloques',
  music: 'Música',
};

/**
 * Drawn block shapes. `c-else` is the two-mouth «si … si no»; `cap` ends a
 * script (no notch below); `boolean` and `reporter` are the hexagon and the
 * rounded value blocks that fit inside other blocks.
 */
export type BlockShape = 'hat' | 'stack' | 'c-block' | 'c-else' | 'boolean' | 'reporter' | 'cap';

/**
 * Piece of a drawn block: plain words, a white input bubble, an icon read
 * aloud by its name, or a hexagon slot where a yes/no block goes (read as
 * its text, or "…" when empty).
 *
 * Nested slots: an input may hold a round block (`reporter`), as in
 * «cambiar y por (velocidad y)», and a hexagon slot a yes/no block
 * (`boolean`), as in both slots of «<…> y <…>». The held block is drawn in
 * place of the slot (its `input` text is then unused) and may hold blocks
 * itself. Nested blocks need unique ids in their guide, never use `inside`,
 * and may be a step's `newBlockId`.
 */
export type BlockPart =
  | string
  | { input: string; block?: ScriptBlock }
  | { icon: string; name: string }
  | { hex: string; block?: ScriptBlock };

/** A block the child adds to the script in one step. */
export interface ScriptBlock {
  id: string;
  shape: BlockShape;
  category: BlockCategory;
  parts: BlockPart[];
  /** Id of the C-block this block goes inside; otherwise it goes under the script. */
  inside?: string;
  /** Inside a «si … si no» (`c-else`): `else` puts the block in its «si no» mouth. */
  branch?: 'else';
  /** Yes/no block (`boolean`) drawn in this block's first hexagon slot that holds no `block`. */
  condition?: ScriptBlock;
}

/**
 * What the stage shows after a step (the costumes are approximate drawings).
 * Costume scenes: still, blink, two-costumes, dance. Motion scenes move the
 * main sprite: `left` stands at the left, `walk` glides to the right, `hop`
 * jumps there with pauses, `return` comes back to the centre, `turn` turns
 * ↻ a little, `bounce` goes and comes back (upside down, as in Scratch) and
 * `arrows` walks the four arrow-key directions.
 * `jump` jumps up and down while the other (not hidden) sprites roll past
 * underneath, from right to left.
 * `rally` comes down diagonally to the other sprites and goes back up, like
 * a ball on a paddle.
 * Looks and sound scenes act on the `focus` sprite: `sound` plays notes,
 * `grow` grows step by step, `pulse` grows and shrinks back, `color` pulses
 * while changing colour; `backdrop` switches to the next backdrop.
 */
export interface StageView {
  scene:
    | 'still' | 'blink' | 'two-costumes' | 'dance'
    | 'left' | 'walk' | 'hop' | 'return' | 'turn' | 'bounce' | 'arrows' | 'jump' | 'rally'
    | 'sound' | 'grow' | 'pulse' | 'color' | 'backdrop';
  /** Variable monitors in the top-left corner of the stage, as Scratch shows them («puntos 3»). */
  monitors?: { name: string; value: string }[];
  /** A list monitor under the variable monitors («Crear una lista»), with its items in order. */
  list?: { name: string; items: string[] };
  /**
   * Something the child paints (no library asset): `maze` has blue walls and a
   * green goal, `maze2` other walls and a yellow goal (level 2), `floor` a red
   * strip along the bottom, `pipes` a green pipe sprite with a gap.
   */
  painted?: 'maze' | 'maze2' | 'floor' | 'pipes';
  /**
   * Copies (clones) of a sprite drawn over the stage: `fall` from the top,
   * `rise` from the bottom (shots), `trail` a row behind the main sprite (a
   * snake body). `count` copies, 3 by default.
   */
  clones?: { sprite: number; motion: 'fall' | 'rise' | 'trail'; count?: number }[];
  /** Answer box of «preguntar … y esperar» at the bottom of the stage, with what the child types. */
  ask?: string;
  /** Short tag drawn on the stage, such as "💨 ¡zas!". */
  badge?: string;
  /** Speech («decir») or thought («pensar») bubbles over sprites. */
  bubbles?: StageBubble[];
  /** Sprites not on the stage yet, or hidden with «esconder» (index in the lesson's sprites). */
  hidden?: number[];
  /** Sprite that pops in with «mostrar» (index in the lesson's sprites). */
  appear?: number;
  /** Sprite the looks and sound scenes act on (index in the lesson's sprites; default the first). */
  focus?: number;
  /** Lesson backdrop shown (index in the lesson's backdrops; default the first). */
  backdrop?: number;
  /** Description of the stage for screen readers. */
  label: string;
  /** "En el escenario verás" text under the stage. */
  see: string;
}

export interface StageBubble {
  /** Index in the lesson's sprites. */
  sprite: number;
  text: string;
  /** A thought cloud («pensar») instead of a speech bubble. */
  think?: boolean;
}

export interface LessonStep {
  tab: { icon: string; label: string };
  title: string;
  /** Text the 🔊 button reads aloud (and the Scratch Cat shows written). */
  speak: string;
  /** Where to find the block: a Scratch category ("Busca en …") or another place. */
  hint: { category: BlockCategory } | { icon: string; text: string };
  add: ScriptBlock[];
  /** Id of the block marked "¡nuevo!" in this step. */
  newBlockId?: string;
  stage: StageView;
}

export interface LessonGuide {
  steps: LessonStep[];
  /** One goal per star the child can earn. */
  stars: [string, string, string];
}

export interface LessonBlock {
  label: string;
  category: BlockCategory;
  /** Id of the lesson that introduced this block, when it is not new here. */
  introducedIn?: string;
}

export interface Lesson {
  /** Stable id: stored progress is keyed by it. */
  id: string;
  /** Position inside its path, from 1. */
  number: number;
  title: string;
  icon: string;
  summary: string;
  blocks: LessonBlock[];
  /** Ids of the official Scratch sprites and backdrops it uses (./assets.ts). */
  assets: string[];
  /** Ids of earlier mini games this lesson builds on (Creador). */
  reuses?: string[];
  /** Step-by-step guide; lessons without one show an "en construcción" page. */
  guide?: LessonGuide;
}

const danceGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '🏁', label: 'Bandera' },
      title: 'Pon el bloque de la bandera',
      speak: 'Paso 1. Ve a Eventos, el color amarillo. Arrastra el bloque «al hacer clic en la bandera verde».',
      hint: { category: 'events' },
      add: [{
        id: 'flag', shape: 'hat', category: 'events',
        parts: ['al hacer clic en', { icon: '🏁', name: 'bandera verde' }],
      }],
      newBlockId: 'flag',
      stage: { scene: 'still', label: 'El gato quieto', see: 'Aún no pasa nada. ¡Falta más!' },
    },
    {
      tab: { icon: '🔁', label: 'Repetir' },
      title: 'Engancha «repetir 10» debajo',
      speak: 'Paso 2. Ve a Control, el color naranja. Engancha «repetir» debajo de la bandera. Deja el número 10.',
      hint: { category: 'control' },
      add: [{ id: 'repeat', shape: 'c-block', category: 'control', parts: ['repetir', { input: '10' }] }],
      newBlockId: 'repeat',
      stage: { scene: 'still', label: 'El gato quieto', see: 'Todavía nada: «repetir» está vacío.' },
    },
    {
      tab: { icon: '👕', label: 'Disfraz' },
      title: 'Mete «siguiente disfraz» dentro',
      speak: 'Paso 3. Ve a Apariencia, el color lila. Mete «siguiente disfraz» dentro de la boca de «repetir».',
      hint: { category: 'looks' },
      add: [{ id: 'costume', shape: 'stack', category: 'looks', parts: ['siguiente disfraz'], inside: 'repeat' }],
      newBlockId: 'costume',
      stage: {
        scene: 'blink', badge: '💨 ¡zas!', label: 'El gato cambia de disfraz muy rápido',
        see: 'Al pulsar 🏁 cambia de disfraz… ¡tan rápido que casi no se ve!',
      },
    },
    {
      tab: { icon: '⏱', label: 'Esperar' },
      title: 'Pon «esperar 0.5» debajo',
      speak: 'Paso 4. Vuelve a Control. Pon «esperar» debajo de «siguiente disfraz», dentro de «repetir». Cambia el 1 por 0.5, con punto.',
      hint: { category: 'control' },
      add: [{
        id: 'wait', shape: 'stack', category: 'control',
        parts: ['esperar', { input: '0.5' }, 'segundos'], inside: 'repeat',
      }],
      newBlockId: 'wait',
      stage: {
        scene: 'two-costumes', label: 'Disfraz 1, después disfraz 2',
        see: '¡Ahora sí! Espera un poquito entre disfraces: un paso de baile.',
      },
    },
    {
      tab: { icon: '▶', label: '¡Prueba!' },
      title: '¡Pulsa la bandera verde!',
      speak: 'Paso 5. Pulsa la bandera verde encima del escenario. ¡Mira cómo baila el gato!',
      hint: { icon: '🏁', text: 'Encima del escenario' },
      add: [],
      stage: {
        scene: 'dance', badge: '💃 x10', label: 'El gato baila 10 veces',
        see: '🏁 ¡El gato baila 10 veces! Ahora gana tus estrellas 👇',
      },
    },
  ],
  stars: ['Lo he construido', '¡El gato baila!', 'Reto: cambia 0.5 por 0.2'],
};

/* Drawn blocks of the Iniciación guides. Ids are unique inside each guide. */
export const flagBlock: ScriptBlock = {
  id: 'flag', shape: 'hat', category: 'events', parts: ['al hacer clic en', { icon: '🏁', name: 'bandera verde' }],
};
export const moveBlock = (id: string, steps: string, inside?: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'motion', parts: ['mover', { input: steps }, 'pasos'], ...(inside ? { inside } : {}) });
export const gotoBlock = (x: string, y: string): ScriptBlock =>
  ({ id: 'goto', shape: 'stack', category: 'motion', parts: ['ir a x:', { input: x }, 'y:', { input: y }] });
export const repeatBlock = (times: string): ScriptBlock =>
  ({ id: 'repeat', shape: 'c-block', category: 'control', parts: ['repetir', { input: times }] });
const keyBlock = (id: string, key: string): ScriptBlock =>
  ({ id, shape: 'hat', category: 'events', parts: ['al presionar tecla', { input: `flecha ${key} ▾` }] });
const pointBlock = (id: string, direction: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'motion', parts: ['apuntar en dirección', { input: direction }] });

const flagStep: LessonStep = {
  tab: { icon: '🏁', label: 'Bandera' },
  title: 'Pon el bloque de la bandera',
  speak: 'Paso 1. Ve a Eventos, el color amarillo. Arrastra el bloque «al hacer clic en la bandera verde».',
  hint: { category: 'events' },
  add: [flagBlock],
  newBlockId: 'flag',
  stage: { scene: 'still', label: 'El gato quieto', see: 'Aún no pasa nada. ¡Falta más!' },
};
const onStage = { icon: '🏁', text: 'Encima del escenario' };
const earnStars = 'Ahora gana tus estrellas 👇';

const walkGuide: LessonGuide = {
  steps: [
    flagStep,
    {
      tab: { icon: '👣', label: 'Mover' },
      title: 'Engancha «mover 10 pasos» debajo',
      speak: 'Paso 2. Ve a Movimiento, el color azul. Engancha «mover 10 pasos» debajo de la bandera, bien pegadito.',
      hint: { category: 'motion' },
      add: [moveBlock('move', '10')],
      newBlockId: 'move',
      stage: {
        scene: 'walk', badge: '👣 10', label: 'El gato avanza un poquito hacia la derecha',
        see: 'Pulsa 🏁: el gato da un pasito hacia delante.',
      },
    },
    {
      tab: { icon: '➕', label: 'Otro más' },
      title: 'Engancha otro «mover 10 pasos»',
      speak: 'Paso 3. Vuelve a Movimiento. Engancha otro «mover 10 pasos» debajo del primero.',
      hint: { category: 'motion' },
      add: [moveBlock('move-2', '10')],
      newBlockId: 'move-2',
      stage: {
        scene: 'walk', badge: '👣 10 + 10', label: 'El gato avanza el doble',
        see: 'Ahora avanza el doble: 10 y 10 son 20 pasos.',
      },
    },
    {
      tab: { icon: '▶', label: '¡Prueba!' },
      title: '¡Pulsa la bandera muchas veces!',
      speak: 'Paso 4. Pulsa la bandera verde una vez, y otra, y otra. ¡El gato camina! Si llega al borde, arrástralo al centro con el ratón.',
      hint: onStage,
      add: [],
      stage: {
        scene: 'walk', badge: '🏁 🏁 🏁', label: 'El gato avanza un poco con cada clic',
        see: `Cada clic, el gato avanza. Si llega al borde, arrástralo al centro. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡El gato camina!', 'Reto: cambia 10 por 50'],
};

const turnGuide: LessonGuide = {
  steps: [
    flagStep,
    {
      tab: { icon: '🎯', label: 'Al centro' },
      title: 'Engancha «ir a x: 0 y: 0» debajo',
      speak: 'Paso 2. Ve a Movimiento, el color azul. Engancha «ir a x, y» debajo de la bandera. Escribe 0 en la x y 0 en la y.',
      hint: { category: 'motion' },
      add: [gotoBlock('0', '0')],
      newBlockId: 'goto',
      stage: {
        scene: 'return', badge: '🎯 x: 0 y: 0', label: 'El gato vuelve al centro del escenario',
        see: 'Arrastra al gato a una esquina y pulsa 🏁: ¡vuelve al centro!',
      },
    },
    {
      tab: { icon: '↻', label: 'Girar' },
      title: 'Engancha «girar ↻ 15 grados»',
      speak: 'Paso 3. Sigue en Movimiento. Engancha «girar 15 grados», el de la flecha hacia la derecha, debajo de «ir a».',
      hint: { category: 'motion' },
      add: [{
        id: 'turn', shape: 'stack', category: 'motion',
        parts: ['girar', { icon: '↻', name: 'a la derecha' }, { input: '15' }, 'grados'],
      }],
      newBlockId: 'turn',
      stage: {
        scene: 'turn', badge: '↻ 15', label: 'El gato gira un poquito',
        see: 'Cada vez que pulsas 🏁 gira un poquito más.',
      },
    },
    {
      tab: { icon: '▶', label: '¡Prueba!' },
      title: 'Arrástralo lejos y pulsa la bandera',
      speak: 'Paso 4. Arrastra al gato lejos con el ratón. Pulsa la bandera verde: ¡vuelve al centro y gira! Pulsa muchas veces y da la vuelta entera.',
      hint: onStage,
      add: [],
      stage: {
        scene: 'turn', badge: '🎯 ↻ ↻ ↻', label: 'El gato vuelve al centro y gira un poco más con cada clic',
        see: `Vuelve al centro y gira un poco más con cada clic. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Gira y vuelve!', 'Reto: añade «mover 50 pasos»'],
};

const startLeft = (step: number): LessonStep => ({
  tab: { icon: '⬅', label: 'Salida' },
  title: 'Engancha «ir a x: -150 y: 0»',
  speak: `Paso ${step}. Ve a Movimiento, el color azul. Engancha «ir a x, y» debajo de la bandera. Escribe menos 150 en la x y 0 en la y.`,
  hint: { category: 'motion' },
  add: [gotoBlock('-150', '0')],
  newBlockId: 'goto',
  stage: {
    scene: 'left', badge: '🎯 x: -150', label: 'El gato a la izquierda del escenario',
    see: 'Pulsa 🏁: el gato salta a la izquierda. Ahí empieza.',
  },
});

const repeatGuide: LessonGuide = {
  steps: [
    flagStep,
    startLeft(2),
    {
      tab: { icon: '🔁', label: 'Repetir' },
      title: 'Engancha «repetir 10» debajo',
      speak: 'Paso 3. Ve a Control, el color naranja. Engancha «repetir» debajo de «ir a». Deja el número 10.',
      hint: { category: 'control' },
      add: [repeatBlock('10')],
      newBlockId: 'repeat',
      stage: { scene: 'left', label: 'El gato quieto a la izquierda', see: 'Todavía no anda: «repetir» está vacío.' },
    },
    {
      tab: { icon: '👣', label: 'Mover' },
      title: 'Mete «mover 10 pasos» dentro',
      speak: 'Paso 4. Ve a Movimiento. Mete «mover 10 pasos» dentro de la boca de «repetir».',
      hint: { category: 'motion' },
      add: [moveBlock('move', '10', 'repeat')],
      newBlockId: 'move',
      stage: {
        scene: 'walk', badge: '👣 x10', label: 'El gato camina de izquierda a derecha',
        see: 'Pulsa 🏁: ¡camina 10 veces seguidas con un solo clic!',
      },
    },
    {
      tab: { icon: '▶', label: '¡Prueba!' },
      title: '¡Pulsa la bandera verde!',
      speak: 'Paso 5. Pulsa la bandera verde. El gato vuelve a la izquierda y camina solo. ¡Sin poner 10 bloques!',
      hint: onStage,
      add: [],
      stage: {
        scene: 'walk', badge: '🔁 x10', label: 'El gato camina 10 veces seguidas',
        see: `Un clic y 10 pasos: ¡eso hace «repetir»! ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Camina solo!', 'Reto: cambia 10 por 20 en «repetir»'],
};

const foreverGuide: LessonGuide = {
  steps: [
    flagStep,
    {
      tab: { icon: '♾️', label: 'Por siempre' },
      title: 'Engancha «por siempre» debajo',
      speak: 'Paso 2. Ve a Control, el color naranja. Engancha «por siempre» debajo de la bandera.',
      hint: { category: 'control' },
      add: [{ id: 'forever', shape: 'c-block', category: 'control', parts: ['por siempre'] }],
      newBlockId: 'forever',
      stage: { scene: 'still', label: 'El gato quieto', see: 'Todavía nada: «por siempre» está vacío.' },
    },
    {
      tab: { icon: '👣', label: 'Mover' },
      title: 'Mete «mover 10 pasos» dentro',
      speak: 'Paso 3. Ve a Movimiento, el color azul. Mete «mover 10 pasos» dentro de «por siempre».',
      hint: { category: 'motion' },
      add: [moveBlock('move', '10', 'forever')],
      newBlockId: 'move',
      stage: {
        scene: 'walk', badge: '♾ 👣', label: 'El gato camina hasta el borde y se queda allí',
        see: 'Pulsa 🏁: camina sin parar… ¡y se queda pegado al borde! Pulsa 🛑 para parar.',
      },
    },
    {
      tab: { icon: '↩', label: 'Rebotar' },
      title: 'Mete «rebotar si toca un borde» debajo',
      speak: 'Paso 4. Sigue en Movimiento. Mete «rebotar si toca un borde» debajo de «mover», dentro de «por siempre».',
      hint: { category: 'motion' },
      add: [{ id: 'bounce', shape: 'stack', category: 'motion', parts: ['rebotar si toca un borde'], inside: 'forever' }],
      newBlockId: 'bounce',
      stage: {
        scene: 'bounce', badge: '↩ ¡boing!', label: 'El gato va y viene, rebota en los bordes',
        see: '¡Rebota y vuelve! De vuelta va boca abajo: en Scratch es normal.',
      },
    },
    {
      tab: { icon: '▶', label: '¡Prueba!' },
      title: '¡Pulsa la bandera verde!',
      speak: 'Paso 5. Pulsa la bandera verde. El gato va y viene para siempre. Para pararlo, pulsa el botón rojo.',
      hint: onStage,
      add: [],
      stage: {
        scene: 'bounce', badge: '♾ sin parar', label: 'El gato va y viene sin parar',
        see: `Va y viene sin parar. Pulsa 🛑 para pararlo. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Rebota sin parar!', 'Reto: cambia 10 por 20'],
};

const waitGuide: LessonGuide = {
  steps: [
    flagStep,
    startLeft(2),
    {
      tab: { icon: '🔁', label: 'Repetir 5' },
      title: 'Engancha «repetir» y escribe 5',
      speak: 'Paso 3. Ve a Control, el color naranja. Engancha «repetir» debajo de «ir a». Cambia el 10 por 5.',
      hint: { category: 'control' },
      add: [repeatBlock('5')],
      newBlockId: 'repeat',
      stage: { scene: 'left', label: 'El gato quieto a la izquierda', see: 'Todavía no anda: «repetir» está vacío.' },
    },
    {
      tab: { icon: '👣', label: 'Mover 50' },
      title: 'Mete «mover 50 pasos» dentro',
      speak: 'Paso 4. Ve a Movimiento, el color azul. Mete «mover» dentro de «repetir». Cambia el 10 por 50.',
      hint: { category: 'motion' },
      add: [moveBlock('move', '50', 'repeat')],
      newBlockId: 'move',
      stage: {
        scene: 'walk', badge: '💨 ¡zas!', label: 'El gato cruza muy rápido',
        see: 'Pulsa 🏁: ¡zas! Cruza tan rápido que no ves los saltos.',
      },
    },
    {
      tab: { icon: '⏱', label: 'Esperar' },
      title: 'Pon «esperar 1 segundos» debajo',
      speak: 'Paso 5. Vuelve a Control. Pon «esperar 1 segundos» debajo de «mover», dentro de «repetir». Pulsa la bandera: ¡salto, pausa, salto!',
      hint: { category: 'control' },
      add: [{
        id: 'wait', shape: 'stack', category: 'control', parts: ['esperar', { input: '1' }, 'segundos'], inside: 'repeat',
      }],
      newBlockId: 'wait',
      stage: {
        scene: 'hop', badge: '⏱ 1 s', label: 'El gato da 5 saltos con una pausa entre cada uno',
        see: `¡Ahora sí! Salta, espera, salta… 5 saltos. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Va despacito!', 'Reto: cambia 1 por 0.5'],
};

const arrowScript = (key: string, direction: string): ScriptBlock[] =>
  [keyBlock(`key-${key}`, key), pointBlock(`point-${key}`, direction), moveBlock(`move-${key}`, '10')];

const keysGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '➡', label: 'Tecla' },
      title: 'Pon «al presionar tecla flecha derecha»',
      speak: 'Paso 1. Ve a Eventos, el color amarillo. Arrastra «al presionar tecla». Abre su menú y elige «flecha derecha».',
      hint: { category: 'events' },
      add: [keyBlock('key-derecha', 'derecha')],
      newBlockId: 'key-derecha',
      stage: { scene: 'still', label: 'El gato quieto', see: 'Aún no pasa nada. ¡Falta más!' },
    },
    {
      tab: { icon: '🧭', label: 'Mira y anda' },
      title: 'Engancha «apuntar en dirección 90» y «mover»',
      speak: 'Paso 2. Ve a Movimiento, el color azul. Engancha «apuntar en dirección 90» y debajo «mover 10 pasos». Haz clic en el escenario y pulsa la flecha derecha del teclado.',
      hint: { category: 'motion' },
      add: [pointBlock('point-derecha', '90'), moveBlock('move-derecha', '10')],
      newBlockId: 'point-derecha',
      stage: {
        scene: 'walk', badge: '➡', label: 'El gato mira a la derecha y avanza',
        see: 'Pulsa ➡ en el teclado: el gato mira a la derecha y anda.',
      },
    },
    {
      tab: { icon: '⬅', label: 'Izquierda' },
      title: 'Otro programa para la flecha izquierda',
      speak: 'Paso 3. Pon otro «al presionar tecla» con «flecha izquierda». Debajo, «apuntar en dirección menos 90» y «mover 10 pasos». Truco: clic derecho en el primero y «Duplicar».',
      hint: { category: 'events' },
      add: arrowScript('izquierda', '-90'),
      newBlockId: 'key-izquierda',
      stage: {
        scene: 'bounce', badge: '➡ ⬅', label: 'El gato va a la derecha y vuelve a la izquierda',
        see: 'Pulsa ⬅ y ➡: va y vuelve. Hacia la izquierda va boca abajo: es normal.',
      },
    },
    {
      tab: { icon: '⬆', label: 'Arriba y abajo' },
      title: 'Dos programas más: arriba y abajo',
      speak: 'Paso 4. Haz lo mismo dos veces más. «Flecha arriba» con «apuntar en dirección 0». «Flecha abajo» con «apuntar en dirección 180».',
      hint: { category: 'events' },
      add: [...arrowScript('arriba', '0'), ...arrowScript('abajo', '180')],
      newBlockId: 'key-arriba',
      stage: {
        scene: 'arrows', badge: '⬆ ⬇ ⬅ ➡', label: 'El gato pasea hacia los cuatro lados',
        see: '¡Ya tienes las 4 flechas! El gato va hacia donde le dices.',
      },
    },
    {
      tab: { icon: '🎮', label: '¡A jugar!' },
      title: 'Juego: Paseo con flechas',
      speak: 'Paso 5. ¡A jugar! Haz clic en el escenario. Usa las flechas del teclado para llevar al gato a las cuatro esquinas.',
      hint: { icon: '⌨️', text: 'Flechas del teclado' },
      add: [],
      stage: {
        scene: 'arrows', badge: '🎮 ¡a jugar!', label: 'El gato pasea con las flechas',
        see: `Lleva al gato a las 4 esquinas. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Paseo con flechas!', 'Reto: cambia 10 por 20 en las 4'],
};

/* Drawn blocks of the Animación guides. */
const flagAt = (id: string): ScriptBlock => ({ ...flagBlock, id });
export const sayBlock = (id: string, text: string, secs = '2'): ScriptBlock => ({
  id, shape: 'stack', category: 'looks', parts: ['decir', { input: text }, 'durante', { input: secs }, 'segundos'],
});
export const waitBlock = (id: string, secs: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'control', parts: ['esperar', { input: secs }, 'segundos'] });
export const backdropBlock = (id: string, name: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'looks', parts: ['cambiar fondo a', { input: `${name} ▾` }] });
const startSoundBlock = (id: string, sound: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'sound', parts: ['iniciar sonido', { input: `${sound} ▾` }] });
export const broadcastBlock: ScriptBlock = { id: 'send', shape: 'stack', category: 'events', parts: ['enviar', { input: 'mensaje1 ▾' }] };
export const receiveBlock: ScriptBlock = { id: 'receive', shape: 'hat', category: 'events', parts: ['al recibir', { input: 'mensaje1 ▾' }] };
const sizeBlock = (id: string, by: string, inside: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'looks', parts: ['cambiar tamaño por', { input: by }], inside });
/** «al presionar tecla <letter>» + «tocar nota <note> durante 0.25 pulsos». */
const noteKey = (letter: string, note: string): ScriptBlock[] => [
  { id: `key-${letter}`, shape: 'hat', category: 'events', parts: ['al presionar tecla', { input: `${letter} ▾` }] },
  {
    id: `note-${letter}`, shape: 'stack', category: 'music',
    parts: ['tocar nota', { input: note }, 'durante', { input: '0.25' }, 'pulsos'],
  },
];
/** The first step (flag) with another stage, e.g. a sprite still to add. */
const flagStepWith = (stage: Partial<StageView>): LessonStep => ({ ...flagStep, stage: { ...flagStep.stage, ...stage } });

const helloGuide: LessonGuide = {
  steps: [
    flagStepWith({ hidden: [1] }),
    {
      tab: { icon: '💬', label: 'Decir' },
      title: 'Engancha «decir ¡Hola! durante 2 segundos»',
      speak: 'Paso 2. Ve a Apariencia, el color lila. Engancha «decir ¡Hola! durante 2 segundos» debajo de la bandera. Borra ¡Hola! y escribe: ¡Hola, loro!',
      hint: { category: 'looks' },
      add: [sayBlock('say', '¡Hola, loro!')],
      newBlockId: 'say',
      stage: {
        scene: 'still', hidden: [1], bubbles: [{ sprite: 0, text: '¡Hola, loro!' }], badge: '⏱ 2 s',
        label: 'El gato dice ¡Hola, loro! en un bocadillo',
        see: 'Pulsa 🏁: el gato saluda 2 segundos y el bocadillo se va.',
      },
    },
    {
      tab: { icon: '🦜', label: 'Loro' },
      title: 'Añade el loro: espera y contesta',
      speak: 'Paso 3. Abajo a la derecha, pulsa «Elige un objeto» y elige el loro, Parrot. Con el loro elegido, pon la bandera. Debajo, «esperar 2 segundos», de Control. Y debajo, «decir ¡Hola, gato! durante 2 segundos».',
      hint: { category: 'control' },
      add: [flagAt('flag-loro'), waitBlock('wait', '2'), sayBlock('say-loro', '¡Hola, gato!')],
      newBlockId: 'wait',
      stage: {
        scene: 'still', bubbles: [{ sprite: 1, text: '¡Hola, gato!' }], badge: '⏱ 2 s',
        label: 'Después de 2 segundos, el loro contesta ¡Hola, gato!',
        see: 'El loro espera a que el gato acabe y luego contesta.',
      },
    },
    {
      tab: { icon: '💭', label: 'Pensar' },
      title: 'Engancha «pensar Mmm…» en el loro',
      speak: 'Paso 4. Sigue en el loro. Ve a Apariencia. Engancha «pensar Mmm…» debajo de «decir». Escribe: Mmm… ¿jugamos?',
      hint: { category: 'looks' },
      add: [{ id: 'think', shape: 'stack', category: 'looks', parts: ['pensar', { input: 'Mmm… ¿jugamos?' }] }],
      newBlockId: 'think',
      stage: {
        scene: 'still', bubbles: [{ sprite: 1, text: 'Mmm… ¿jugamos?', think: true }],
        label: 'El loro piensa Mmm… ¿jugamos? en una nube',
        see: 'Al final el loro piensa. La nube de pensar se queda.',
      },
    },
    {
      tab: { icon: '▶', label: '¡Prueba!' },
      title: '¡Pulsa la bandera verde!',
      speak: 'Paso 5. Pulsa la bandera verde. El gato saluda, el loro contesta y luego piensa. ¡Una conversación!',
      hint: onStage,
      add: [],
      stage: {
        scene: 'still', badge: '💬 💭',
        bubbles: [{ sprite: 0, text: '¡Hola, loro!' }, { sprite: 1, text: 'Mmm… ¿jugamos?', think: true }],
        label: 'El gato saluda al loro y el loro piensa',
        see: `El gato y el loro se saludan. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Se saludan!', 'Reto: escribe tus propios saludos'],
};

const meowGuide: LessonGuide = {
  steps: [
    flagStepWith({ hidden: [1] }),
    {
      tab: { icon: '🔁', label: 'Repetir 3' },
      title: 'Engancha «repetir» y escribe 3',
      speak: 'Paso 2. Ve a Control, el color naranja. Engancha «repetir» debajo de la bandera. Cambia el 10 por 3.',
      hint: { category: 'control' },
      add: [repeatBlock('3')],
      newBlockId: 'repeat',
      stage: { scene: 'still', hidden: [1], label: 'El gato quieto', see: 'Todavía nada: «repetir» está vacío.' },
    },
    {
      tab: { icon: '🔊', label: 'Miau' },
      title: 'Mete «tocar sonido Miau hasta que termine»',
      speak: 'Paso 3. Ve a Sonido, el color rosa. Mete «tocar sonido Miau hasta que termine» dentro de «repetir». Sube el volumen y pulsa la bandera.',
      hint: { category: 'sound' },
      add: [{
        id: 'meow', shape: 'stack', category: 'sound',
        parts: ['tocar sonido', { input: 'Miau ▾' }, 'hasta que termine'], inside: 'repeat',
      }],
      newBlockId: 'meow',
      stage: {
        scene: 'sound', hidden: [1], badge: '🔊 Miau x3', label: 'El gato maúlla tres veces, una detrás de otra',
        see: 'Pulsa 🏁: ¡miau, miau, miau! Cada miau espera a que acabe el anterior.',
      },
    },
    {
      tab: { icon: '🐶', label: 'Perro' },
      title: 'Añade el perro: bandera y «esperar 3»',
      speak: 'Paso 4. Abajo a la derecha, pulsa «Elige un objeto» y elige el perro, Dog2. Con el perro elegido, pon la bandera. Debajo, «esperar» de Control, con un 3.',
      hint: { category: 'control' },
      add: [flagAt('flag-perro'), waitBlock('wait', '3')],
      newBlockId: 'wait',
      stage: {
        scene: 'still', badge: '⏱ 3 s', label: 'El gato y el perro',
        see: 'El perro espera 3 segundos a que el gato acabe.',
      },
    },
    {
      tab: { icon: '🐕', label: '¡Guau!' },
      title: 'Engancha «iniciar sonido» y «decir ¡Guau!»',
      speak: 'Paso 5. Sigue en el perro. Ve a Sonido y engancha «iniciar sonido Dog1». Debajo, de Apariencia, «decir ¡Guau! durante 1 segundos». Pulsa la bandera: ¡el ladrido y el bocadillo salen a la vez!',
      hint: { category: 'sound' },
      add: [startSoundBlock('bark', 'Dog1'), sayBlock('say', '¡Guau!', '1')],
      newBlockId: 'bark',
      stage: {
        scene: 'sound', focus: 1, bubbles: [{ sprite: 1, text: '¡Guau!' }], badge: '🔊 ¡Guau!',
        label: 'El perro ladra y a la vez dice ¡Guau!',
        see: `«iniciar sonido» no espera: suena y sigue. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Miau y guau!', 'Reto: cambia 3 por 5 en «repetir»'],
};

const pianoGuide: LessonGuide = {
  steps: [
    {
      ...flagStep,
      tab: { icon: '🎹', label: 'Teclado' },
      title: 'Añade el teclado y pon la bandera',
      speak: 'Paso 1. Abajo a la derecha, pulsa «Elige un objeto» y elige el teclado, Keyboard. Después ve a Eventos, el color amarillo, y arrastra «al hacer clic en la bandera verde».',
      stage: { scene: 'still', label: 'El teclado quieto', see: 'Aún no suena nada. ¡Falta más!' },
    },
    {
      tab: { icon: '🧩', label: 'Música' },
      title: 'Añade Música y pon «fijar instrumento»',
      speak: 'Paso 2. Abajo a la izquierda, pulsa el botón azul «Añadir extensión» y elige Música. Aparece Música, el color verde. Engancha «fijar instrumento a (1) Piano» debajo de la bandera.',
      hint: { category: 'music' },
      add: [{ id: 'instrument', shape: 'stack', category: 'music', parts: ['fijar instrumento a', { input: '(1) Piano ▾' }] }],
      newBlockId: 'instrument',
      stage: {
        scene: 'still', badge: '🎹 Piano', label: 'El teclado quieto, ahora con sonido de piano',
        see: 'Tu teclado ya suena como un piano. Aún no toca nada.',
      },
    },
    {
      tab: { icon: '🎵', label: 'Tecla a' },
      title: 'La tecla a toca do',
      speak: 'Paso 3. Pon «al presionar tecla», de Eventos, y elige la letra a. Debajo, de Música, «tocar nota 60 durante 0.25 pulsos». La nota 60 es do. Haz clic en el escenario y pulsa la a.',
      hint: { category: 'music' },
      add: noteKey('a', '60'),
      newBlockId: 'note-a',
      stage: {
        scene: 'sound', badge: '🎵 a = do', label: 'El teclado toca la nota do',
        see: 'Pulsa la a del teclado: ¡suena do!',
      },
    },
    {
      tab: { icon: '🎶', label: 'Teclas s y d' },
      title: 'Dos teclas más: s y d',
      speak: 'Paso 4. Haz dos programas iguales. La tecla s con la nota 62, re. La tecla d con la nota 64, mi. Truco: clic derecho en el primero y «Duplicar».',
      hint: { category: 'events' },
      add: [...noteKey('s', '62'), ...noteKey('d', '64')],
      newBlockId: 'key-s',
      stage: {
        scene: 'sound', badge: '🎵 do re mi', label: 'El teclado toca do, re y mi',
        see: 'Pulsa a, s y d: do, re, mi. ¡Ya es una escala!',
      },
    },
    {
      tab: { icon: '🎹', label: '¡A tocar!' },
      title: 'Teclas f y g, ¡y a tocar!',
      speak: 'Paso 5. Dos más: la tecla f con la nota 65, fa. La tecla g con la nota 67, sol. Ahora toca Cumpleaños feliz: a, a, s, a, f, d. Y luego: a, a, s, a, g, f.',
      hint: { category: 'events' },
      add: [...noteKey('f', '65'), ...noteKey('g', '67')],
      newBlockId: 'key-f',
      stage: {
        scene: 'sound', badge: '🎹 a s d f g', label: 'El teclado toca Cumpleaños feliz',
        see: `Toca a a s a f d: ¡Cumpleaños feliz! ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Mi piano suena!', 'Reto: elige otro instrumento'],
};

const growGuide: LessonGuide = {
  steps: [
    {
      ...flagStep,
      speak: 'Paso 1. Abajo a la derecha, pulsa «Elige un objeto» y elige la mariposa, Butterfly 1. Ve a Eventos, el color amarillo, y arrastra «al hacer clic en la bandera verde».',
      stage: { scene: 'still', label: 'La mariposa quieta', see: 'Aún no pasa nada. ¡Falta más!' },
    },
    {
      tab: { icon: '📏', label: 'Tamaño' },
      title: 'Engancha «fijar tamaño al 100 %»',
      speak: 'Paso 2. Ve a Apariencia, el color lila. Engancha «fijar tamaño al 100 %» debajo de la bandera. Así siempre empieza con su tamaño normal.',
      hint: { category: 'looks' },
      add: [{ id: 'setsize', shape: 'stack', category: 'looks', parts: ['fijar tamaño al', { input: '100' }, '%'] }],
      newBlockId: 'setsize',
      stage: {
        scene: 'still', badge: '📏 100 %', label: 'La mariposa con su tamaño normal',
        see: 'Pulsa 🏁: la mariposa tiene su tamaño normal.',
      },
    },
    {
      tab: { icon: '⬆', label: 'Crece' },
      title: '«repetir 10» con «cambiar tamaño por 10»',
      speak: 'Paso 3. Ve a Control y engancha «repetir 10». Luego ve a Apariencia y mete dentro «cambiar tamaño por 10».',
      hint: { category: 'looks' },
      add: [repeatBlock('10'), sizeBlock('grow', '10', 'repeat')],
      newBlockId: 'grow',
      stage: {
        scene: 'grow', badge: '⬆ x10', label: 'La mariposa crece poco a poco',
        see: 'Pulsa 🏁: ¡la mariposa crece y crece!',
      },
    },
    {
      tab: { icon: '⬇', label: 'Encoge' },
      title: 'Otro «repetir» con «cambiar tamaño por -10»',
      speak: 'Paso 4. Engancha otro «repetir 10» debajo del primero, fuera de su boca. Mete dentro «cambiar tamaño por» y escribe menos 10.',
      hint: { category: 'looks' },
      add: [{ ...repeatBlock('10'), id: 'repeat-2' }, sizeBlock('shrink', '-10', 'repeat-2')],
      newBlockId: 'shrink',
      stage: {
        scene: 'pulse', badge: '⬆ ⬇', label: 'La mariposa crece y luego encoge',
        see: 'Crece y luego encoge. ¡Como si respirara!',
      },
    },
    {
      tab: { icon: '🌈', label: 'Color' },
      title: 'Mete «cambiar efecto color por 25»',
      speak: 'Paso 5. En Apariencia, busca «cambiar efecto color por 25». Mételo en el segundo «repetir», debajo de «cambiar tamaño». Pulsa la bandera muchas veces.',
      hint: { category: 'looks' },
      add: [{
        id: 'effect', shape: 'stack', category: 'looks',
        parts: ['cambiar efecto', { input: 'color ▾' }, 'por', { input: '25' }], inside: 'repeat-2',
      }],
      newBlockId: 'effect',
      stage: {
        scene: 'color', badge: '🌈', label: 'La mariposa crece, encoge y cambia de color',
        see: `Crece, encoge y cambia de color. ¡Cada clic, otro color! ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Crece y encoge!', 'Reto: cambia 25 por 50 en el color'],
};

const backdropGuide: LessonGuide = {
  steps: [
    {
      ...flagStep,
      tab: { icon: '🖼️', label: 'Fondos' },
      title: 'Elige dos fondos y pon la bandera',
      speak: 'Paso 1. Abajo a la derecha, pulsa «Elige un fondo» y elige Forest. Hazlo otra vez y elige Beach Malibu. Arriba a la izquierda, pulsa la pestaña Código: este programa va en el Escenario. Ve a Eventos y arrastra la bandera.',
      stage: {
        scene: 'still', backdrop: 1, label: 'El escenario con la playa',
        see: 'Ya tienes el bosque y la playa. Ahora se ve la playa.',
      },
    },
    {
      tab: { icon: '🌲', label: 'Bosque' },
      title: 'Engancha «cambiar fondo a Forest»',
      speak: 'Paso 2. Ve a Apariencia, el color lila. Engancha «cambiar fondo a» debajo de la bandera. Abre su menú y elige Forest.',
      hint: { category: 'looks' },
      add: [backdropBlock('backdrop', 'Forest')],
      newBlockId: 'backdrop',
      stage: { scene: 'still', badge: '🌲 Forest', label: 'El escenario con el bosque', see: 'Pulsa 🏁: ¡estás en el bosque!' },
    },
    {
      tab: { icon: '⏱', label: 'Esperar' },
      title: 'Pon «esperar 2 segundos» debajo',
      speak: 'Paso 3. Ve a Control, el color naranja. Engancha «esperar» debajo de «cambiar fondo». Escribe 2.',
      hint: { category: 'control' },
      add: [waitBlock('wait', '2')],
      newBlockId: 'wait',
      stage: {
        scene: 'still', badge: '⏱ 2 s', label: 'El bosque se queda 2 segundos',
        see: 'El bosque se queda 2 segundos. ¡Falta el cambio!',
      },
    },
    {
      tab: { icon: '🏖️', label: 'Playa' },
      title: 'Engancha «cambiar fondo a Beach Malibu»',
      speak: 'Paso 4. Vuelve a Apariencia. Engancha otro «cambiar fondo a» debajo de «esperar». En su menú, elige Beach Malibu.',
      hint: { category: 'looks' },
      add: [backdropBlock('backdrop-2', 'Beach Malibu')],
      newBlockId: 'backdrop-2',
      stage: {
        scene: 'backdrop', badge: '🌲 ➡ 🏖️', label: 'El fondo pasa del bosque a la playa',
        see: 'Pulsa 🏁: bosque, espera… ¡y playa!',
      },
    },
    {
      tab: { icon: '▶', label: '¡Prueba!' },
      title: '¡Pulsa la bandera verde!',
      speak: 'Paso 5. Pulsa la bandera verde. Primero el bosque, 2 segundos, y luego ¡la playa! Pulsa otra vez: vuelve a empezar en el bosque.',
      hint: onStage,
      add: [],
      stage: {
        scene: 'backdrop', badge: '🏁 🌲 ➡ 🏖️', label: 'Con cada clic, del bosque a la playa',
        see: `Del bosque a la playa con un clic. ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Del bosque a la playa!', 'Reto: añade un tercer fondo'],
};

const storyGuide: LessonGuide = {
  steps: [
    {
      ...flagStep,
      tab: { icon: '📖', label: 'Escena' },
      title: 'Elige fondos, el loro y pon la bandera',
      speak: 'Paso 1. Abajo a la derecha, pulsa «Elige un fondo» y elige Jungle. Otra vez: Castle 1. Pulsa «Elige un objeto» y elige el loro, Parrot. Ahora haz clic en el gato y pon la bandera de Eventos.',
      stage: {
        scene: 'still', backdrop: 1, label: 'El gato y el loro delante del castillo',
        see: 'Ya están el gato, el loro y los dos fondos.',
      },
    },
    {
      tab: { icon: '💬', label: 'Gato' },
      title: 'El gato: a la jungla y pregunta',
      speak: 'Paso 2. En el gato, ve a Apariencia. Engancha «cambiar fondo a» y elige Jungle. Debajo, «decir durante 2 segundos» con: ¡Hola, loro! ¿Vamos al castillo?',
      hint: { category: 'looks' },
      add: [backdropBlock('backdrop', 'Jungle'), sayBlock('say', '¡Hola, loro! ¿Vamos al castillo?')],
      newBlockId: 'say',
      stage: {
        scene: 'still', bubbles: [{ sprite: 0, text: '¡Hola, loro! ¿Vamos al castillo?' }],
        label: 'En la jungla, el gato pregunta al loro si van al castillo',
        see: 'Pulsa 🏁: la jungla, y el gato pregunta.',
      },
    },
    {
      tab: { icon: '📨', label: 'Enviar' },
      title: 'Engancha «enviar mensaje1»',
      speak: 'Paso 3. Ve a Eventos, el color amarillo. Engancha «enviar mensaje1» debajo de «decir». Es un aviso para el loro.',
      hint: { category: 'events' },
      add: [broadcastBlock],
      newBlockId: 'send',
      stage: {
        scene: 'still', bubbles: [{ sprite: 0, text: '¡Hola, loro! ¿Vamos al castillo?' }], badge: '📨 mensaje1',
        label: 'El gato pregunta y envía el aviso mensaje1',
        see: 'El gato manda el aviso… pero el loro aún no sabe qué hacer.',
      },
    },
    {
      tab: { icon: '🦜', label: 'Al recibir' },
      title: 'En el loro: «al recibir mensaje1»',
      speak: 'Paso 4. Haz clic en el loro. Ve a Eventos y arrastra «al recibir mensaje1». Debajo, de Apariencia, «cambiar fondo a Castle 1».',
      hint: { category: 'events' },
      add: [receiveBlock, backdropBlock('backdrop-2', 'Castle 1')],
      newBlockId: 'receive',
      stage: {
        scene: 'backdrop', badge: '📨 ➡ 🏰', label: 'Al loro le llega el aviso y el fondo pasa de la jungla al castillo',
        see: 'Cuando le llega el aviso, ¡vamos al castillo!',
      },
    },
    {
      tab: { icon: '🏰', label: '¡Fin!' },
      title: 'El loro habla y… ¡prueba!',
      speak: 'Paso 5. Sigue en el loro. Engancha «decir durante 2 segundos» con: ¡Ya estamos en el castillo! Pulsa la bandera verde y mira tu cuento.',
      hint: { category: 'looks' },
      add: [sayBlock('say-loro', '¡Ya estamos en el castillo!')],
      newBlockId: 'say-loro',
      stage: {
        scene: 'backdrop', bubbles: [{ sprite: 1, text: '¡Ya estamos en el castillo!' }], badge: '📖 ¡fin!',
        label: 'El fondo pasa al castillo y el loro dice ¡Ya estamos en el castillo!',
        see: `Pulsa 🏁: ¡tu primer cuento! ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Mi cuento funciona!', 'Reto: añade otra frase al cuento'],
};

const greeting = '¡Feliz Navidad, mamá y papá!';
const christmasGuide: LessonGuide = {
  steps: [
    {
      ...flagStep,
      tab: { icon: '🎄', label: 'Escena' },
      title: 'Elige el fondo y los objetos',
      speak: 'Paso 1. Abajo a la derecha, pulsa «Elige un fondo» y elige Winter. Pulsa «Elige un objeto» y añade Snowman, Reindeer y Gift. Haz clic en el muñeco de nieve y pon la bandera de Eventos.',
      stage: {
        scene: 'still', label: 'El muñeco de nieve, el regalo y el reno en un paisaje nevado',
        see: 'Tu tarjeta ya tiene fondo y objetos.',
      },
    },
    {
      tab: { icon: '✏️', label: 'Tu mensaje' },
      title: 'Escribe tu mensaje con los nombres de tu familia',
      speak: `Paso 2. Ve a Apariencia, el color lila. Engancha «decir durante 2 segundos». Borra ¡Hola! y escribe tu mensaje con los nombres de tu familia. Por ejemplo: ${greeting}`,
      hint: { category: 'looks' },
      add: [sayBlock('say', greeting)],
      newBlockId: 'say',
      stage: {
        scene: 'still', bubbles: [{ sprite: 0, text: greeting }], badge: '✏️ ¡tus nombres!',
        label: `El muñeco de nieve dice ${greeting}`,
        see: 'Pulsa 🏁: el muñeco dice tu mensaje. ¡Escribe los nombres que quieras!',
      },
    },
    {
      tab: { icon: '🎁', label: 'Esconder' },
      title: 'Avisa y esconde el regalo',
      speak: 'Paso 3. En el muñeco, engancha «enviar mensaje1», de Eventos, debajo de «decir». Ahora haz clic en el regalo. Pon la bandera y debajo «esconder», de Apariencia.',
      hint: { category: 'looks' },
      add: [broadcastBlock, flagAt('flag-regalo'), { id: 'hide', shape: 'stack', category: 'looks', parts: ['esconder'] }],
      newBlockId: 'hide',
      stage: {
        scene: 'still', hidden: [1], bubbles: [{ sprite: 0, text: greeting }], badge: '💨 ¿y el regalo?',
        label: 'El muñeco habla y el regalo no se ve',
        see: 'Pulsa 🏁: el regalo desaparece. ¡Es una sorpresa!',
      },
    },
    {
      tab: { icon: '✨', label: 'Mostrar' },
      title: '«al recibir mensaje1»: aparece y suena',
      speak: 'Paso 4. Sigue en el regalo. Pon «al recibir mensaje1» y debajo «mostrar». En la pestaña Sonidos, pulsa «Elige un sonido» y elige Bell Toll. Vuelve a Código y engancha «iniciar sonido Bell Toll».',
      hint: { category: 'looks' },
      add: [
        receiveBlock, { id: 'show', shape: 'stack', category: 'looks', parts: ['mostrar'] },
        startSoundBlock('bell', 'Bell Toll'),
      ],
      newBlockId: 'show',
      stage: {
        scene: 'sound', focus: 1, appear: 1, badge: '🔔 ¡sorpresa!', label: 'El regalo aparece y suena una campana',
        see: 'Cuando el muñeco acaba de hablar, ¡aparece el regalo con una campana!',
      },
    },
    {
      tab: { icon: '📺', label: '¡Enséñala!' },
      title: 'Pantalla completa y ¡a felicitar!',
      speak: 'Paso 5. Arriba a la derecha del escenario, pulsa el botón de pantalla completa. Pulsa la bandera verde y enseña tu tarjeta a tu familia. ¡Feliz Navidad!',
      hint: { icon: '📺', text: 'Arriba a la derecha del escenario' },
      add: [],
      stage: {
        scene: 'still', appear: 1, bubbles: [{ sprite: 0, text: greeting }], badge: '📺 🎄',
        label: 'La tarjeta terminada: el muñeco felicita y aparece el regalo',
        see: `¡Enséñala en grande a tu familia! ${earnStars}`,
      },
    },
  ],
  stars: ['Lo he construido', '¡Mi tarjeta felicita!', 'Reto: que el reno también hable'],
};

/* Drawn blocks of the Juegos guides. */
const within = (block: ScriptBlock, inside: string, branch?: 'else'): ScriptBlock =>
  ({ ...block, inside, ...(branch ? { branch } : {}) });
const foreverBlock = (id = 'forever'): ScriptBlock => ({ id, shape: 'c-block', category: 'control', parts: ['por siempre'] });
/** «¿tocando …?» with a menu choice: borde, puntero del ratón or a sprite. */
const touchingBlock = (id: string, what: string): ScriptBlock =>
  ({ id, shape: 'boolean', category: 'sensing', parts: ['¿tocando', { input: `${what} ▾` }, '?'] });
const colourBlock = (id: string, icon: string, name: string): ScriptBlock =>
  ({ id, shape: 'boolean', category: 'sensing', parts: ['¿tocando el color', { icon, name }, '?'] });
const ifBlock = (id: string, condition: ScriptBlock, inside: string): ScriptBlock =>
  ({ id, shape: 'c-block', category: 'control', parts: ['si', { hex: '' }, 'entonces'], condition, inside });
/** «ir a» with its menu: posición aleatoria, puntero del ratón or a sprite. */
const goToBlock = (id: string, where: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'motion', parts: ['ir a', { input: `${where} ▾` }] });
const towardsBlock = (id: string, what: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'motion', parts: ['apuntar hacia', { input: `${what} ▾` }] });
const setVarBlock = (id: string, variable: string, value: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'variables', parts: ['dar a', { input: `${variable} ▾` }, 'el valor', { input: value }] });
const addVarBlock = (id: string, variable: string, by: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'variables', parts: ['sumar a', { input: `${variable} ▾` }, { input: by }] });
const setSizeBlock = (id: string, percent: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'looks', parts: ['fijar tamaño al', { input: percent }, '%'] });
const changeYBlock = (id: string, by: string, inside: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'motion', parts: ['cambiar y por', { input: by }], inside });
const stopBlock: ScriptBlock = { id: 'stop', shape: 'cap', category: 'control', parts: ['detener', { input: 'todos ▾' }] };
/** «al presionar tecla flecha …» + «apuntar en dirección …» (+ «mover» when the sprite does not walk on its own). */
const steerScript = (key: string, direction: string, steps?: string): ScriptBlock[] => [
  keyBlock(`key-${key}`, key), pointBlock(`point-${key}`, direction),
  ...(steps ? [moveBlock(`move-${key}`, steps)] : []),
];
const playMouse = { icon: '🖱️', text: 'Mueve el ratón por el escenario' };
const playStep = (step: Omit<LessonStep, 'tab'> & { tab?: LessonStep['tab'] }): LessonStep =>
  ({ tab: { icon: '🎮', label: '¡A jugar!' }, ...step });

const borderGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '♾️', label: 'Anda solo' },
      title: 'Bandera, «ir a x: 0 y: 0» y «por siempre»',
      speak: 'Paso 1. Esto ya lo sabes. Pon la bandera, de Eventos. Debajo, «ir a x: 0 y: 0», de Movimiento. Debajo, «por siempre», de Control, el color naranja. Mete dentro «mover» y cambia el 10 por 3.',
      hint: { category: 'control' },
      add: [flagBlock, gotoBlock('0', '0'), foreverBlock(), moveBlock('move', '3', 'forever')],
      newBlockId: 'forever',
      stage: {
        scene: 'walk', badge: '♾ 👣', label: 'El gato anda solo hasta el borde y se queda allí',
        see: 'Pulsa 🏁: el gato anda solo… ¡y se queda pegado al borde!',
      },
    },
    {
      tab: { icon: '🤔', label: 'Si… entonces' },
      title: 'Mete «si ¿tocando borde? entonces»',
      speak: 'Paso 2. Ve a Control. Mete «si entonces» dentro de «por siempre», debajo de «mover». Ve a Sensores, el color azul clarito. Arrastra «¿tocando puntero del ratón?» al hueco de «si». Abre su menú y elige «borde».',
      hint: { category: 'control' },
      add: [ifBlock('if', touchingBlock('touching', 'borde'), 'forever')],
      newBlockId: 'if',
      stage: {
        scene: 'walk', badge: '🤔 ¿borde?', label: 'El gato anda hasta el borde; «si» pregunta, pero aún no hace nada',
        see: 'Ahora el gato pregunta: ¿toco el borde? Pero «si» está vacío.',
      },
    },
    {
      tab: { icon: '🎯', label: '¡Al centro!' },
      title: 'Dentro de «si»: «¡Uy!» y al centro',
      speak: 'Paso 3. Ve a Apariencia. Mete dentro de «si» «decir ¡Uy! durante 1 segundos». Debajo, de Movimiento, otro «ir a x: 0 y: 0». Pulsa la bandera: si toca el borde, ¡vuelve al centro!',
      hint: { category: 'looks' },
      add: [within(sayBlock('uy', '¡Uy!', '1'), 'if'), within({ ...gotoBlock('0', '0'), id: 'back' }, 'if')],
      newBlockId: 'uy',
      stage: {
        scene: 'still', bubbles: [{ sprite: 0, text: '¡Uy!' }], badge: '🧱 ➜ 🎯',
        label: 'El gato toca el borde, dice ¡Uy! y vuelve al centro',
        see: 'Si toca el borde, dice «¡Uy!» y vuelve al centro.',
      },
    },
    {
      tab: { icon: '⬆', label: 'Flechas' },
      title: 'Las 4 flechas cambian hacia dónde va',
      speak: 'Paso 4. Como en Teclas mágicas: pon «al presionar tecla flecha derecha», de Eventos, y debajo «apuntar en dirección 90». Haz lo mismo con flecha izquierda y menos 90, flecha arriba y 0, flecha abajo y 180. Esta vez sin «mover»: ¡el gato ya anda solo!',
      hint: { category: 'events' },
      add: [...steerScript('derecha', '90'), ...steerScript('izquierda', '-90'), ...steerScript('arriba', '0'), ...steerScript('abajo', '180')],
      newBlockId: 'key-derecha',
      stage: {
        scene: 'arrows', badge: '⬆ ⬇ ⬅ ➡', label: 'El gato anda solo y cambia de camino con las flechas',
        see: 'Con las flechas, el gato cambia de camino. Hacia la izquierda va boca abajo: es normal.',
      },
    },
    playStep({
      title: 'Juego: ¡no toques el borde!',
      speak: 'Paso 5. ¡A jugar! Pulsa la bandera y haz clic en el escenario. Con las flechas, lleva al gato sin tocar el borde. Si lo tocas, dice ¡Uy! y vuelve al centro. ¿Puedes dar una vuelta entera al escenario?',
      hint: { icon: '⌨️', text: 'Flechas del teclado' },
      add: [],
      stage: {
        scene: 'arrows', badge: '🎮 ¡a jugar!', label: 'El gato da una vuelta al escenario sin tocar el borde',
        see: `Da una vuelta entera sin tocar el borde. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡Doy la vuelta sin tocar el borde!', 'Reto: cambia 3 por 6 en «mover»'],
};

const chaseGuide: LessonGuide = {
  steps: [
    {
      ...flagStep,
      title: 'Bandera y «por siempre»',
      speak: 'Paso 1. Ve a Eventos, el color amarillo, y arrastra la bandera. Debajo, de Control, el color naranja, engancha «por siempre».',
      hint: { category: 'control' },
      add: [flagBlock, foreverBlock()],
      newBlockId: 'forever',
      stage: { scene: 'still', label: 'El gato quieto', see: 'Aún no pasa nada: «por siempre» está vacío.' },
    },
    {
      tab: { icon: '🖱️', label: 'Persigue' },
      title: 'Mete «apuntar hacia puntero del ratón» y «mover 4 pasos»',
      speak: 'Paso 2. Ve a Movimiento, el color azul. Mete «apuntar hacia puntero del ratón» dentro de «por siempre». Debajo, «mover» con un 4. Pulsa la bandera y mueve el ratón por el escenario.',
      hint: { category: 'motion' },
      add: [within(towardsBlock('towards', 'puntero del ratón'), 'forever'), moveBlock('move', '4', 'forever')],
      newBlockId: 'towards',
      stage: {
        scene: 'walk', badge: '🐱 ➡ 🖱️', label: 'El gato va hacia el puntero del ratón',
        see: '¡El gato sigue al ratón! Si va a la izquierda, va boca abajo: es normal.',
      },
    },
    {
      tab: { icon: '🤔', label: 'Si… entonces' },
      title: 'Mete «si ¿tocando puntero del ratón? entonces»',
      speak: 'Paso 3. Ve a Control. Mete «si entonces» dentro de «por siempre», debajo de «mover». Ve a Sensores, el color azul clarito. Arrastra «¿tocando puntero del ratón?» al hueco de «si».',
      hint: { category: 'control' },
      add: [ifBlock('if', touchingBlock('touching', 'puntero del ratón'), 'forever')],
      newBlockId: 'if',
      stage: {
        scene: 'walk', badge: '🤔 ¿te toca?', label: 'El gato va hacia el ratón; «si» pregunta, pero aún no hace nada',
        see: 'El gato pregunta: ¿toco el ratón? Pero «si» está vacío.',
      },
    },
    {
      tab: { icon: '💬', label: '¡Te pillé!' },
      title: 'Dentro de «si»: «¡Te pillé!» y al centro',
      speak: 'Paso 4. Ve a Apariencia. Mete dentro de «si» «decir ¡Te pillé! durante 1 segundos». Debajo, de Movimiento, «ir a x: 0 y: 0».',
      hint: { category: 'looks' },
      add: [within(sayBlock('caught', '¡Te pillé!', '1'), 'if'), within(gotoBlock('0', '0'), 'if')],
      newBlockId: 'caught',
      stage: {
        scene: 'still', bubbles: [{ sprite: 0, text: '¡Te pillé!' }], badge: '🖱️ ✅',
        label: 'El gato toca el puntero del ratón y dice ¡Te pillé!',
        see: 'Si te alcanza, dice «¡Te pillé!» y vuelve al centro.',
      },
    },
    playStep({
      title: 'Juego: ¡que no te pille!',
      speak: 'Paso 5. ¡A jugar! Pulsa la bandera. Mueve el ratón por el escenario y huye del gato. Si te toca, te ha pillado. ¿Aguantas 10 segundos sin que te pille?',
      hint: playMouse,
      add: [],
      stage: {
        scene: 'walk', badge: '🎮 ¡huye!', label: 'El gato persigue al ratón por el escenario',
        see: `Aguanta 10 segundos sin que te pille. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡Aguanto 10 segundos!', 'Reto: cambia 4 por 6 en «mover»'],
};

/** The bowl of Atrapa la manzana and Contrarreloj: it follows the mouse. */
const bowlScript: ScriptBlock[] = [flagBlock, foreverBlock(), within(goToBlock('follow', 'puntero del ratón'), 'forever')];

const appleGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '🥣', label: 'Cuenco' },
      title: 'Elige la manzana y el cuenco',
      speak: 'Paso 1. Abajo a la derecha, pulsa «Elige un objeto» y elige Apple. En la casilla «Objeto», cámbiale el nombre por Manzana. Haz lo mismo con Bowl y llámalo Cuenco. Con el cuenco elegido, pon la bandera y «por siempre». Mete dentro «ir a posición aleatoria», de Movimiento, y en su menú elige «puntero del ratón».',
      hint: { category: 'motion' },
      add: bowlScript,
      newBlockId: 'follow',
      stage: {
        scene: 'still', badge: '🥣 ➡ 🖱️', label: 'La manzana y el cuenco; el cuenco sigue al ratón',
        see: 'Pulsa 🏁 y mueve el ratón: ¡el cuenco lo sigue!',
      },
    },
    {
      tab: { icon: '🎲', label: 'Al azar' },
      title: 'En la manzana: «ir a posición aleatoria»',
      speak: 'Paso 2. Haz clic en la manzana. Pon la bandera y debajo, de Movimiento, «ir a posición aleatoria». Pulsa la bandera muchas veces: ¡cada vez sale en otro sitio!',
      hint: { category: 'motion' },
      add: [flagAt('flag-manzana'), goToBlock('random', 'posición aleatoria')],
      newBlockId: 'random',
      stage: {
        scene: 'still', appear: 0, badge: '🎲', label: 'La manzana aparece en un sitio al azar',
        see: 'Cada vez que pulsas 🏁, la manzana sale en otro sitio.',
      },
    },
    {
      tab: { icon: '🤔', label: 'Si… entonces' },
      title: '«por siempre» con «si ¿tocando Cuenco? entonces»',
      speak: 'Paso 3. Sigue en la manzana. De Control, engancha «por siempre» y mete dentro «si entonces». Ve a Sensores, el color azul clarito. Arrastra «¿tocando puntero del ratón?» al hueco de «si». Abre su menú y elige Cuenco.',
      hint: { category: 'control' },
      add: [foreverBlock('forever-manzana'), ifBlock('if', touchingBlock('touching', 'Cuenco'), 'forever-manzana')],
      newBlockId: 'if',
      stage: {
        scene: 'still', badge: '🤔 ¿cuenco?', label: 'La manzana pregunta si la toca el cuenco',
        see: 'La manzana pregunta todo el rato: ¿me toca el cuenco? Pero «si» está vacío.',
      },
    },
    {
      tab: { icon: '😋', label: '¡Ñam!' },
      title: 'Dentro de «si»: «¡Ñam!» y a otro sitio',
      speak: 'Paso 4. Ve a Apariencia. Mete dentro de «si» «decir ¡Ñam! durante 1 segundos». Debajo, de Movimiento, otro «ir a posición aleatoria».',
      hint: { category: 'looks' },
      add: [within(sayBlock('nam', '¡Ñam!', '1'), 'if'), within(goToBlock('random-2', 'posición aleatoria'), 'if')],
      newBlockId: 'nam',
      stage: {
        scene: 'still', bubbles: [{ sprite: 0, text: '¡Ñam!' }], badge: '🥣 ✅ 🍎',
        label: 'El cuenco toca la manzana: la manzana dice ¡Ñam! y salta a otro sitio',
        see: 'Cuando el cuenco la toca: «¡Ñam!» y la manzana salta a otro sitio.',
      },
    },
    playStep({
      title: 'Juego: ¡atrapa 10 manzanas!',
      speak: 'Paso 5. ¡A jugar! Pulsa la bandera. Mueve el ratón para llevar el cuenco hasta la manzana. Cuenta las manzanas que atrapas. ¿Llegas a 10?',
      hint: playMouse,
      add: [],
      stage: {
        scene: 'still', appear: 0, badge: '🎮 🍎 x10', label: 'La manzana salta a otro sitio cada vez que la atrapa el cuenco',
        see: `Atrapa 10 manzanas con el cuenco. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡Atrapo 10 manzanas!', 'Reto: pon «fijar tamaño al 50 %» en el cuenco'],
};

const balloonGuide: LessonGuide = {
  steps: [
    {
      ...flagStep,
      tab: { icon: '🎈', label: 'Globo' },
      title: 'El globo y la variable puntos',
      speak: 'Paso 1. Abajo a la derecha, pulsa «Elige un objeto» y elige Balloon1. En la casilla «Objeto», llámalo Globo. Ve a Variables, el color naranja oscuro. Pulsa «Crear una variable», escribe puntos y pulsa «Aceptar». Pon la bandera y debajo «dar a puntos el valor 0».',
      hint: { category: 'variables' },
      add: [flagBlock, setVarBlock('set', 'puntos', '0')],
      newBlockId: 'set',
      stage: {
        scene: 'still', monitors: [{ name: 'puntos', value: '0' }], badge: '🏆 0',
        label: 'El globo y el marcador de puntos a 0',
        see: 'Arriba a la izquierda ves «puntos». Al pulsar 🏁 se pone a 0.',
      },
    },
    {
      tab: { icon: '🎲', label: 'Salta' },
      title: '«por siempre»: a otro sitio cada segundo',
      speak: 'Paso 2. Ve a Control y engancha «por siempre». Mete dentro «ir a posición aleatoria», de Movimiento, y debajo «esperar 1 segundos».',
      hint: { category: 'control' },
      add: [foreverBlock(), within(goToBlock('random', 'posición aleatoria'), 'forever'), within(waitBlock('wait', '1'), 'forever')],
      newBlockId: 'forever',
      stage: {
        scene: 'still', appear: 0, monitors: [{ name: 'puntos', value: '0' }], badge: '🎲 ⏱ 1 s',
        label: 'El globo salta a otro sitio cada segundo',
        see: 'Pulsa 🏁: ¡el globo salta de sitio cada segundo!',
      },
    },
    {
      tab: { icon: '👆', label: 'Clic' },
      title: '«al hacer clic en este objeto»: ¡suma 1!',
      speak: 'Paso 3. Ve a Eventos y arrastra «al hacer clic en este objeto». Debajo, de Variables, «sumar a puntos 1». Pulsa la bandera y pincha el globo.',
      hint: { category: 'events' },
      add: [
        { id: 'clickme', shape: 'hat', category: 'events', parts: ['al hacer clic en este objeto'] },
        addVarBlock('add', 'puntos', '1'),
      ],
      newBlockId: 'clickme',
      stage: {
        scene: 'still', monitors: [{ name: 'puntos', value: '1' }], badge: '👆 +1',
        label: 'Pinchas el globo y puntos sube a 1',
        see: 'Cada vez que pinchas el globo, ¡puntos sube 1!',
      },
    },
    {
      tab: { icon: '💥', label: '¡Pum!' },
      title: '«iniciar sonido Pop» y a otro sitio',
      speak: 'Paso 4. Ve a Sonido, el color rosa. Engancha «iniciar sonido Pop» debajo de «sumar». Debajo, de Movimiento, «ir a posición aleatoria».',
      hint: { category: 'sound' },
      add: [startSoundBlock('pop', 'Pop'), goToBlock('random-2', 'posición aleatoria')],
      newBlockId: 'pop',
      stage: {
        scene: 'sound', monitors: [{ name: 'puntos', value: '2' }], badge: '💥 ¡pum!',
        label: 'El globo suena pop y salta a otro sitio',
        see: '¡Pum! Suena y el globo se escapa a otro sitio.',
      },
    },
    playStep({
      title: 'Juego: ¡consigue 10 puntos!',
      speak: 'Paso 5. ¡A jugar! Pulsa la bandera y pincha el globo muchas veces. Cada globo es un punto. ¿Llegas a 10 puntos?',
      hint: { icon: '👆', text: 'Pincha el globo en el escenario' },
      add: [],
      stage: {
        scene: 'still', appear: 0, monitors: [{ name: 'puntos', value: '10' }], badge: '🎮 🏆 10',
        label: 'El globo salta y el marcador llega a 10 puntos',
        see: `Consigue 10 puntos. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡Consigo 10 puntos!', 'Reto: cambia 1 por 0.5 en «esperar»'],
};

const rockGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '🐱', label: 'Gato' },
      title: 'Llama Gato al gato y ponlo en el suelo',
      speak: 'Paso 1. Con el gato elegido, en la casilla «Objeto», cámbiale el nombre por Gato. Pon la bandera y debajo, de Movimiento, «ir a x: 0 y: -100». Así empieza abajo, en el suelo.',
      hint: { category: 'motion' },
      add: [flagBlock, gotoBlock('0', '-100')],
      newBlockId: 'goto',
      stage: {
        scene: 'still', hidden: [1], badge: '🎯 y: -100', label: 'El gato abajo, en el suelo',
        see: 'Pulsa 🏁: el gato se pone abajo.',
      },
    },
    {
      tab: { icon: '⬆', label: 'Saltar' },
      title: 'Espacio: sube y baja con «cambiar y»',
      speak: 'Paso 2. Sigue en el gato. Pon «al presionar tecla espacio», de Eventos. Debajo, «repetir» con un 15. Dentro, de Movimiento, «cambiar y por 10»: sube. Debajo, otro «repetir 15» con «cambiar y por menos 10»: baja.',
      hint: { category: 'motion' },
      add: [
        { id: 'key', shape: 'hat', category: 'events', parts: ['al presionar tecla', { input: 'espacio ▾' }] },
        repeatBlock('15'), changeYBlock('up', '10', 'repeat'),
        { ...repeatBlock('15'), id: 'repeat-2' }, changeYBlock('down', '-10', 'repeat-2'),
      ],
      newBlockId: 'up',
      stage: {
        scene: 'jump', hidden: [1], badge: '⬆ ⬇', label: 'El gato salta: sube y baja',
        see: 'Pulsa la barra espaciadora: ¡el gato salta!',
      },
    },
    {
      tab: { icon: '🪨', label: 'Rocas' },
      title: 'Elige las rocas: pequeñas y a la derecha',
      speak: 'Paso 3. Pulsa «Elige un objeto» y elige Rocks. En la casilla «Objeto», llámalas Rocas. Con las rocas elegidas, pon la bandera. Debajo, de Apariencia, «fijar tamaño al 50 %». Y de Movimiento, «ir a x: 200 y: -150».',
      hint: { category: 'looks' },
      add: [flagAt('flag-rocas'), setSizeBlock('size', '50'), { ...gotoBlock('200', '-150'), id: 'goto-rocas' }],
      newBlockId: 'size',
      stage: {
        scene: 'still', badge: '🪨 50 %', label: 'El gato y las rocas, pequeñas, a la derecha',
        see: 'Pulsa 🏁: las rocas se hacen pequeñas y se ponen a la derecha.',
      },
    },
    {
      tab: { icon: '🔁', label: 'Hasta que' },
      title: '«repetir hasta que ¿tocando Gato?»',
      speak: 'Paso 4. Sigue en las rocas. Ve a Control y engancha «repetir hasta que». Ve a Sensores y mete «¿tocando puntero del ratón?» en su hueco; en el menú, elige Gato. Dentro, «mover 6 pasos» y «rebotar si toca un borde». Debajo, fuera, «decir ¡Pum! durante 2 segundos».',
      hint: { category: 'control' },
      add: [
        {
          id: 'until', shape: 'c-block', category: 'control', parts: ['repetir hasta que', { hex: '' }],
          condition: touchingBlock('touching', 'Gato'),
        },
        moveBlock('move', '6', 'until'),
        { id: 'bounce', shape: 'stack', category: 'motion', parts: ['rebotar si toca un borde'], inside: 'until' },
        sayBlock('pum', '¡Pum!'),
      ],
      newBlockId: 'until',
      stage: {
        scene: 'jump', badge: '🪨 ⬅ hasta el gato', label: 'Las rocas ruedan hacia el gato y el gato salta por encima',
        see: 'Las rocas ruedan hasta que tocan al gato. A la vuelta van boca abajo: es normal.',
      },
    },
    playStep({
      title: 'Juego: ¡salta las rocas!',
      speak: 'Paso 5. ¡A jugar! Pulsa la bandera y haz clic en el escenario. Pulsa la barra espaciadora para saltar las rocas. Si te tocan, dicen ¡Pum! y se paran: has perdido. ¿Saltas 10 veces seguidas?',
      hint: { icon: '⌨️', text: 'La barra espaciadora' },
      add: [],
      stage: {
        scene: 'jump', badge: '🎮 ¡salta!', label: 'El gato salta las rocas que pasan por debajo',
        see: `Salta las rocas 10 veces seguidas. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡Salto 10 rocas seguidas!', 'Reto: cambia 6 por 8 en las rocas'],
};

const clockGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '🥣', label: 'Cuenco' },
      title: 'Manzana y cuenco: el cuenco sigue al ratón',
      speak: 'Paso 1. Como en Atrapa la manzana: pulsa «Elige un objeto» y elige Apple. En la casilla «Objeto», llámala Manzana. Elige Bowl y llámalo Cuenco. En el cuenco, pon la bandera y «por siempre» con «ir a puntero del ratón» dentro.',
      hint: { category: 'motion' },
      add: bowlScript,
      newBlockId: 'follow',
      stage: {
        scene: 'still', badge: '🥣 ➡ 🖱️', label: 'La manzana y el cuenco; el cuenco sigue al ratón',
        see: 'Pulsa 🏁 y mueve el ratón: el cuenco lo sigue.',
      },
    },
    {
      tab: { icon: '🏆', label: 'Puntos' },
      title: 'En la manzana: puntos a 0 y a cualquier sitio',
      speak: 'Paso 2. Haz clic en la manzana. Ve a Variables, pulsa «Crear una variable» y escribe puntos. Pon la bandera, «dar a puntos el valor 0» y «por siempre» con «ir a posición aleatoria» dentro.',
      hint: { category: 'variables' },
      add: [
        flagAt('flag-manzana'), setVarBlock('set', 'puntos', '0'), foreverBlock('forever-manzana'),
        within(goToBlock('random', 'posición aleatoria'), 'forever-manzana'),
      ],
      newBlockId: 'set',
      stage: {
        scene: 'still', appear: 0, monitors: [{ name: 'puntos', value: '0' }], badge: '🎲 💨',
        label: 'La manzana salta de sitio sin parar',
        see: 'Pulsa 🏁: ¡la manzana salta sin parar! Le falta esperar.',
      },
    },
    {
      tab: { icon: '⏳', label: 'Esperar hasta' },
      title: '«esperar hasta que ¿tocando Cuenco?» y suma 1',
      speak: 'Paso 3. Ve a Control. Mete «esperar hasta que» debajo de «ir a posición aleatoria». Ve a Sensores y mete «¿tocando puntero del ratón?» en su hueco; en el menú, elige Cuenco. Debajo, de Variables, «sumar a puntos 1».',
      hint: { category: 'control' },
      add: [
        {
          id: 'until', shape: 'stack', category: 'control', parts: ['esperar hasta que', { hex: '' }],
          condition: touchingBlock('touching', 'Cuenco'), inside: 'forever-manzana',
        },
        within(addVarBlock('add', 'puntos', '1'), 'forever-manzana'),
      ],
      newBlockId: 'until',
      stage: {
        scene: 'still', appear: 0, monitors: [{ name: 'puntos', value: '1' }], badge: '🥣 ✅ +1',
        label: 'La manzana espera al cuenco; cuando la toca, puntos sube 1 y la manzana salta',
        see: 'La manzana espera quieta hasta que llega el cuenco. Entonces: ¡puntos + 1 y a otro sitio!',
      },
    },
    {
      tab: { icon: '⏱', label: 'Tiempo' },
      title: 'La variable tiempo: de 30 a 0',
      speak: 'Paso 4. Sigue en la manzana. Pulsa «Crear una variable» y escribe tiempo. Pon otra bandera, «dar a tiempo el valor 30» y «repetir 30». Dentro, «esperar 1 segundos» y «sumar a tiempo menos 1».',
      hint: { category: 'variables' },
      add: [
        flagAt('flag-tiempo'), setVarBlock('set-time', 'tiempo', '30'), repeatBlock('30'),
        within(waitBlock('wait', '1'), 'repeat'), within(addVarBlock('add-time', 'tiempo', '-1'), 'repeat'),
      ],
      newBlockId: 'add-time',
      stage: {
        scene: 'still', monitors: [{ name: 'puntos', value: '3' }, { name: 'tiempo', value: '27' }], badge: '⏱ 30, 29, 28…',
        label: 'El tiempo baja de uno en uno',
        see: 'Cada segundo, tiempo baja 1: 30, 29, 28…',
      },
    },
    playStep({
      title: '«detener todos» y ¡a jugar!',
      speak: 'Paso 5. Engancha «detener todos», de Control, debajo de «repetir 30», fuera de su boca. ¡A jugar! Pulsa la bandera y atrapa manzanas con el cuenco. Cuando tiempo llega a 0, todo se para. ¿Consigues 15 puntos?',
      hint: { category: 'control' },
      add: [stopBlock],
      newBlockId: 'stop',
      stage: {
        scene: 'still', monitors: [{ name: 'puntos', value: '15' }, { name: 'tiempo', value: '0' }], badge: '🛑 ¡tiempo!',
        label: 'El tiempo llega a 0 y el juego se para con 15 puntos',
        see: `Consigue 15 puntos antes de que tiempo llegue a 0. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡15 puntos a tiempo!', 'Reto: cambia 30 por 20 en los dos sitios'],
};

const fishGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '🦀', label: 'Cangrejo' },
      title: 'El pez y el cangrejo, que persigue al pez',
      speak: 'Paso 1. Pulsa «Elige un objeto» y elige Fish. En la casilla «Objeto», llámalo Pez. Elige Crab y llámalo Cangrejo. En el cangrejo, pon la bandera, «ir a x: 150 y: -100» y «por siempre». Dentro, «apuntar hacia», con Pez en su menú, y «mover 2 pasos».',
      hint: { category: 'motion' },
      add: [
        flagBlock, gotoBlock('150', '-100'), foreverBlock(),
        within(towardsBlock('towards', 'Pez'), 'forever'), moveBlock('move', '2', 'forever'),
      ],
      newBlockId: 'towards',
      stage: {
        scene: 'still', badge: '🦀 ➡ 🐟', label: 'El cangrejo va despacito hacia el pez',
        see: 'Pulsa 🏁: el cangrejo va despacito hacia el pez.',
      },
    },
    {
      tab: { icon: '🐟', label: 'Pez' },
      title: 'El pez: puntos a 0 y sigue al ratón',
      speak: 'Paso 2. Haz clic en el pez. Ve a Variables, pulsa «Crear una variable» y escribe puntos. Pon la bandera y «dar a puntos el valor 0». Debajo, «por siempre» con «apuntar hacia puntero del ratón» y «mover 4 pasos».',
      hint: { category: 'variables' },
      add: [
        flagAt('flag-pez'), setVarBlock('set', 'puntos', '0'), foreverBlock('forever-pez'),
        within(towardsBlock('towards-pez', 'puntero del ratón'), 'forever-pez'), moveBlock('move-pez', '4', 'forever-pez'),
      ],
      newBlockId: 'set',
      stage: {
        scene: 'walk', monitors: [{ name: 'puntos', value: '0' }], badge: '🐟 ➡ 🖱️',
        label: 'El pez nada hacia el puntero del ratón',
        see: 'Mueve el ratón: ¡el pez lo sigue!',
      },
    },
    {
      tab: { icon: '🔀', label: 'Si… si no' },
      title: '«si ¿tocando Cangrejo? entonces … si no»',
      speak: 'Paso 3. Ve a Control. Mete «si entonces, si no» dentro de «por siempre», debajo de «mover». Ve a Sensores y mete «¿tocando puntero del ratón?» en su hueco; en el menú, elige Cangrejo. En la boca de arriba: «decir ¡Ay! durante 1 segundos», «dar a puntos el valor 0» e «ir a x: -150 y: 0».',
      hint: { category: 'control' },
      add: [
        {
          id: 'ifelse', shape: 'c-else', category: 'control', parts: ['si', { hex: '' }, 'entonces'],
          condition: touchingBlock('touching', 'Cangrejo'), inside: 'forever-pez',
        },
        within(sayBlock('ay', '¡Ay!', '1'), 'ifelse'), within(setVarBlock('reset', 'puntos', '0'), 'ifelse'),
        within({ ...gotoBlock('-150', '0'), id: 'start' }, 'ifelse'),
      ],
      newBlockId: 'ifelse',
      stage: {
        scene: 'still', bubbles: [{ sprite: 0, text: '¡Ay!' }], monitors: [{ name: 'puntos', value: '0' }], badge: '🦀 ✅ ¡Ay!',
        label: 'El cangrejo toca al pez: el pez dice ¡Ay! y puntos vuelve a 0',
        see: 'Si el cangrejo lo toca: «¡Ay!», puntos a 0 y el pez vuelve a empezar.',
      },
    },
    {
      tab: { icon: '😋', label: 'Si no: come' },
      title: 'En «si no»: «sumar a puntos 1»',
      speak: 'Paso 4. Ve a Variables. Mete «sumar a puntos 1» en la boca de abajo, la de «si no». Si el cangrejo no lo toca, el pez come: ¡suma puntos!',
      hint: { category: 'variables' },
      add: [within(addVarBlock('add', 'puntos', '1'), 'ifelse', 'else')],
      newBlockId: 'add',
      stage: {
        scene: 'walk', monitors: [{ name: 'puntos', value: '120' }], badge: '❌ 🦀 ➜ +1',
        label: 'El pez nada lejos del cangrejo y puntos sube sin parar',
        see: 'Mientras el cangrejo no lo toca, ¡puntos sube y sube!',
      },
    },
    playStep({
      title: 'Juego: ¡que no te toque el cangrejo!',
      speak: 'Paso 5. ¡A jugar! Pulsa la bandera. Mueve el ratón para que el pez nade lejos del cangrejo. Si te toca, puntos vuelve a 0. ¿Llegas a 500 puntos?',
      hint: playMouse,
      add: [],
      stage: {
        scene: 'walk', monitors: [{ name: 'puntos', value: '500' }], badge: '🎮 🏆 500',
        label: 'El pez nada lejos del cangrejo y llega a 500 puntos',
        see: `Llega a 500 puntos sin que te toque el cangrejo. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡Llego a 500 puntos!', 'Reto: cambia 2 por 3 en el cangrejo'],
};

const mazeStart = (id: string): ScriptBlock => ({ ...gotoBlock('-190', '-130'), id });
const mazeGuide: LessonGuide = {
  steps: [
    {
      tab: { icon: '🖌️', label: 'Pinta' },
      title: 'Pinta tu laberinto',
      speak: 'Paso 1. Abajo a la derecha, haz clic en «Escenario». Arriba, pulsa la pestaña «Fondos». Elige el «Rectángulo», pon el «Relleno» azul y dibuja las paredes. Deja caminos anchos. Pinta un cuadrado verde: la meta.',
      hint: { icon: '🖌️', text: 'Escenario, pestaña Fondos' },
      add: [],
      stage: {
        scene: 'still', painted: 'maze', hidden: [0], label: 'Un laberinto pintado: paredes azules y una meta verde',
        see: 'Paredes azules, caminos anchos y una meta verde.',
      },
    },
    {
      tab: { icon: '🦇', label: 'Murciélago' },
      title: 'El murciélago, pequeño, en la salida',
      speak: 'Paso 2. Pulsa «Elige un objeto» y elige Bat. En la casilla «Objeto», llámalo Murciélago. Pon la bandera y, de Apariencia, «fijar tamaño al 40 %». Arrástralo a la salida y engancha «ir a x: y:», de Movimiento: ya trae los números de ese sitio.',
      hint: { category: 'motion' },
      add: [flagBlock, setSizeBlock('size', '40'), gotoBlock('-190', '-130')],
      newBlockId: 'goto',
      stage: {
        scene: 'left', painted: 'maze', badge: '🦇 salida', label: 'El murciélago pequeño en la salida del laberinto',
        see: 'Pulsa 🏁: el murciélago se hace pequeño y va a la salida.',
      },
    },
    {
      tab: { icon: '🟦', label: 'Paredes' },
      title: '«si ¿tocando el color azul?»: ¡a la salida!',
      speak: 'Paso 3. De Control, engancha «por siempre» y mete dentro «si entonces». Ve a Sensores y mete «¿tocando el color?» en su hueco. Haz clic en su color, pulsa el cuentagotas de abajo y toca una pared azul. Dentro de «si», «ir a x: y:» con los números de la salida.',
      hint: { category: 'control' },
      add: [foreverBlock(), ifBlock('wall', colourBlock('wall-colour', '🟦', 'azul'), 'forever'), within(mazeStart('restart'), 'wall')],
      newBlockId: 'wall',
      stage: {
        scene: 'left', painted: 'maze', badge: '🟦 ➜ salida', label: 'Si el murciélago toca una pared azul, vuelve a la salida',
        see: 'Pulsa 🏁 y arrastra el murciélago a una pared: ¡vuelve a la salida!',
      },
    },
    {
      tab: { icon: '⬆', label: 'Flechas' },
      title: 'Las 4 flechas mueven al murciélago',
      speak: 'Paso 4. Como en Teclas mágicas: «al presionar tecla flecha derecha», «apuntar en dirección 90» y «mover 5 pasos». Haz lo mismo con flecha izquierda y menos 90, flecha arriba y 0, flecha abajo y 180. Truco: clic derecho y «Duplicar».',
      hint: { category: 'events' },
      add: [
        ...steerScript('derecha', '90', '5'), ...steerScript('izquierda', '-90', '5'),
        ...steerScript('arriba', '0', '5'), ...steerScript('abajo', '180', '5'),
      ],
      newBlockId: 'key-derecha',
      stage: {
        scene: 'arrows', painted: 'maze', badge: '⬆ ⬇ ⬅ ➡', label: 'El murciélago vuela por el laberinto con las flechas',
        see: 'Con las flechas, el murciélago vuela por los caminos.',
      },
    },
    playStep({
      title: 'La meta verde y ¡a jugar!',
      speak: 'Paso 5. Mete otro «si entonces» dentro de «por siempre», con «¿tocando el color?». Con el cuentagotas, toca la meta verde. Dentro, «decir ¡He ganado! durante 2 segundos» y «detener todos». ¡A jugar! Lleva al murciélago a la meta sin tocar las paredes.',
      hint: { category: 'control' },
      add: [
        ifBlock('goal', colourBlock('goal-colour', '🟩', 'verde'), 'forever'),
        within(sayBlock('won', '¡He ganado!'), 'goal'), within(stopBlock, 'goal'),
      ],
      newBlockId: 'goal',
      stage: {
        scene: 'still', painted: 'maze', bubbles: [{ sprite: 0, text: '¡He ganado!' }], badge: '🟩 ¡meta!',
        label: 'El murciélago llega a la meta verde y dice ¡He ganado!',
        see: `Llega a la meta sin tocar las paredes. ${earnStars}`,
      },
    }),
  ],
  stars: ['Lo he construido', '¡Llego a la meta!', 'Reto: pinta un laberinto más difícil'],
};

type LessonData = Omit<Lesson, 'number'>;

/** Numbers the lessons of a path 1..N in the order they are listed. */
const numbered = (list: LessonData[]): Lesson[] => list.map((lesson, i) => ({ ...lesson, number: i + 1 }));

const flag: LessonBlock = { label: 'al hacer clic en 🏁', category: 'events', introducedIn: 'el-gato-camina' };
const move: LessonBlock = { label: 'mover 10 pasos', category: 'motion', introducedIn: 'el-gato-camina' };
const repeat: LessonBlock = { label: 'repetir', category: 'control', introducedIn: 'otra-vez' };
const forever: LessonBlock = { label: 'por siempre', category: 'control', introducedIn: 'para-siempre' };
const wait: LessonBlock = { label: 'esperar 1 segundos', category: 'control', introducedIn: 'espera-un-poco' };
const ifThen: LessonBlock = { label: 'si … entonces', category: 'control', introducedIn: 'no-toques-el-borde' };
const addToVar = (variable: string, by: string): LessonBlock =>
  ({ label: `sumar a ${variable} ${by}`, category: 'variables', introducedIn: 'explota-globos' });

/** Nivel 1: eventos, movimiento y repetir. */
export const iniciacion: Lesson[] = numbered([
  {
    id: 'el-gato-camina', title: 'El gato camina', icon: '🚶',
    summary: 'Pulsa la bandera y el gato camina.',
    blocks: [
      { label: 'al hacer clic en 🏁', category: 'events' },
      { label: 'mover 10 pasos', category: 'motion' },
    ],
    assets: ['gato'],
    guide: walkGuide,
  },
  {
    id: 'gira-y-vuelve', title: 'Gira y vuelve', icon: '🔄',
    summary: 'El gato gira y vuelve a su sitio.',
    blocks: [
      { label: 'girar ↻ 15 grados', category: 'motion' },
      { label: 'ir a x: 0 y: 0', category: 'motion' },
      move,
    ],
    assets: ['gato'],
    guide: turnGuide,
  },
  {
    id: 'otra-vez', title: 'Otra vez y otra vez', icon: '🔁',
    summary: 'Repite pasos sin ponerlos muchas veces.',
    blocks: [
      { label: 'repetir', category: 'control' },
      move,
    ],
    assets: ['gato'],
    guide: repeatGuide,
  },
  {
    id: 'para-siempre', title: 'Para siempre', icon: '♾️',
    summary: 'El gato anda sin parar y rebota en el borde.',
    blocks: [
      { label: 'por siempre', category: 'control' },
      { label: 'rebotar si toca un borde', category: 'motion' },
      move,
    ],
    assets: ['gato'],
    guide: foreverGuide,
  },
  {
    id: 'espera-un-poco', title: 'Espera un poco', icon: '⏱️',
    summary: 'Haz pausas para ir más despacio.',
    blocks: [
      { label: 'esperar 1 segundos', category: 'control' },
      repeat,
    ],
    assets: ['gato'],
    guide: waitGuide,
  },
  {
    id: 'teclas-magicas', title: 'Teclas mágicas', icon: '⌨️',
    summary: 'Mueve al gato con las flechas. Juego: Paseo con flechas.',
    blocks: [
      { label: 'al presionar tecla flecha derecha', category: 'events' },
      { label: 'apuntar en dirección 90', category: 'motion' },
      move,
    ],
    assets: ['gato'],
    guide: keysGuide,
  },
]);

/** Nivel 2: apariencia, sonido, disfraces y mensajes. */
export const animacion: Lesson[] = numbered([
  {
    id: 'el-gato-baila', title: '¡El gato baila!', icon: '💃',
    summary: 'Haz que el gato baile cambiando de disfraz muchas veces.',
    blocks: [
      { label: 'siguiente disfraz', category: 'looks' },
      repeat,
      wait,
    ],
    assets: ['gato'],
    guide: danceGuide,
  },
  {
    id: 'hola', title: '¡Hola!', icon: '💬',
    summary: 'El gato y el loro se saludan.',
    blocks: [
      { label: 'decir ¡Hola! durante 2 segundos', category: 'looks' },
      { label: 'pensar Mmm…', category: 'looks' },
      flag,
    ],
    assets: ['gato', 'loro'],
    guide: helloGuide,
  },
  {
    id: 'miau', title: 'Miau', icon: '🔊',
    summary: 'El gato maúlla y el perro ladra.',
    blocks: [
      { label: 'tocar sonido Miau hasta que termine', category: 'sound' },
      { label: 'iniciar sonido Miau', category: 'sound' },
      flag,
    ],
    assets: ['gato', 'perro'],
    guide: meowGuide,
  },
  {
    id: 'piano-musical', title: 'Piano musical', icon: '🎹',
    summary: 'Cada tecla toca una nota. ¡Toca tu canción!',
    blocks: [
      { label: 'tocar nota 60 durante 0.25 pulsos', category: 'music' },
      { label: 'fijar instrumento a (1) Piano', category: 'music' },
      { label: 'al presionar tecla a', category: 'events', introducedIn: 'teclas-magicas' },
    ],
    assets: ['teclado'],
    guide: pianoGuide,
  },
  {
    id: 'crece-y-encoge', title: 'Crece y encoge', icon: '🦋',
    summary: 'La mariposa crece, encoge y cambia de color.',
    blocks: [
      { label: 'cambiar tamaño por 10', category: 'looks' },
      { label: 'cambiar efecto color por 25', category: 'looks' },
      { label: 'fijar tamaño al 100 %', category: 'looks' },
      repeat,
    ],
    assets: ['mariposa'],
    guide: growGuide,
  },
  {
    id: 'cambio-de-escenario', title: 'Cambio de escenario', icon: '🏞️',
    summary: 'Cambia el fondo: ¡del bosque a la playa!',
    blocks: [
      { label: 'cambiar fondo a Playa', category: 'looks' },
      wait,
    ],
    assets: ['bosque', 'playa'],
    guide: backdropGuide,
  },
  {
    id: 'mi-primer-cuento', title: 'Mi primer cuento', icon: '📖',
    summary: 'Cuenta un cuento: el gato y el loro se avisan con mensajes.',
    blocks: [
      { label: 'enviar mensaje1', category: 'events' },
      { label: 'al recibir mensaje1', category: 'events' },
      { label: 'decir ¡Hola! durante 2 segundos', category: 'looks', introducedIn: 'hola' },
      { label: 'cambiar fondo a Playa', category: 'looks', introducedIn: 'cambio-de-escenario' },
    ],
    assets: ['gato', 'loro', 'jungla', 'castillo'],
    guide: storyGuide,
  },
  {
    id: 'felicitacion-navidad', title: 'Felicitación de Navidad', icon: '🎄',
    summary: 'Haz una tarjeta de Navidad con tu mensaje y los nombres de tu familia.',
    blocks: [
      { label: 'esconder', category: 'looks' },
      { label: 'mostrar', category: 'looks' },
      { label: 'decir ¡Feliz Navidad! durante 2 segundos', category: 'looks', introducedIn: 'hola' },
      { label: 'al recibir mensaje1', category: 'events', introducedIn: 'mi-primer-cuento' },
    ],
    assets: ['muneco-de-nieve', 'regalo', 'reno', 'invierno'],
    guide: christmasGuide,
  },
]);

/** Nivel 3: un mini juego por estructura (si…entonces, sensores, variables). */
export const juegos: Lesson[] = numbered([
  {
    id: 'no-toques-el-borde', title: 'No toques el borde', icon: '🧱',
    summary: 'Si el gato toca el borde, ¡vuelve al centro!',
    blocks: [
      { label: 'si … entonces', category: 'control' },
      { label: '¿tocando borde?', category: 'sensing' },
      forever,
    ],
    assets: ['gato'],
    guide: borderGuide,
  },
  {
    id: 'atrapa-al-raton', title: 'Atrapa al ratón', icon: '🖱️',
    summary: 'El gato persigue el puntero del ratón.',
    blocks: [
      { label: 'apuntar hacia puntero del ratón', category: 'motion' },
      { label: '¿tocando puntero del ratón?', category: 'sensing' },
      ifThen,
    ],
    assets: ['gato'],
    guide: chaseGuide,
  },
  {
    id: 'atrapa-la-manzana', title: 'Atrapa la manzana', icon: '🍎',
    summary: 'Mueve el cuenco y atrapa la manzana.',
    blocks: [
      { label: 'ir a posición aleatoria', category: 'motion' },
      { label: '¿tocando Cuenco?', category: 'sensing' },
      ifThen,
    ],
    assets: ['manzana', 'cuenco'],
    guide: appleGuide,
  },
  {
    id: 'explota-globos', title: 'Explota globos', icon: '🎈',
    summary: 'Pincha los globos y suma puntos.',
    blocks: [
      { label: 'al hacer clic en este objeto', category: 'events' },
      { label: 'dar a puntos el valor 0', category: 'variables' },
      { label: 'sumar a puntos 1', category: 'variables' },
    ],
    assets: ['globo'],
    guide: balloonGuide,
  },
  {
    id: 'salta-la-roca', title: 'Salta la roca', icon: '🪨',
    summary: 'El gato salta para no chocar con la roca.',
    blocks: [
      { label: 'cambiar y por 10', category: 'motion' },
      { label: 'repetir hasta que', category: 'control' },
      { label: 'al presionar tecla espacio', category: 'events', introducedIn: 'teclas-magicas' },
    ],
    assets: ['gato', 'rocas'],
    guide: rockGuide,
  },
  {
    id: 'contrarreloj', title: 'Contrarreloj', icon: '⏳',
    summary: '¡Atrapa manzanas antes de que se acabe el tiempo!',
    blocks: [
      { label: 'esperar hasta que', category: 'control' },
      { label: 'detener todos', category: 'control' },
      addToVar('tiempo', '-1'),
    ],
    assets: ['manzana', 'cuenco'],
    guide: clockGuide,
  },
  {
    id: 'pez-hambriento', title: 'Pez hambriento', icon: '🐟',
    summary: 'El pez come, pero si toca el cangrejo… ¡cuidado!',
    blocks: [
      { label: 'si … si no', category: 'control' },
      { label: '¿tocando Cangrejo?', category: 'sensing', introducedIn: 'atrapa-la-manzana' },
    ],
    assets: ['pez', 'cangrejo'],
    guide: fishGuide,
  },
  {
    id: 'laberinto', title: 'Laberinto', icon: '🌀',
    summary: 'Guía al murciélago sin tocar las paredes.',
    blocks: [
      { label: '¿tocando el color …?', category: 'sensing' },
      { label: 'ir a x: 0 y: 0', category: 'motion', introducedIn: 'gira-y-vuelve' },
      ifThen,
    ],
    assets: ['murcielago'],
    guide: mazeGuide,
  },
]);

/** Nivel 4: juegos más grandes hechos con los mini juegos de Juegos. */
export const creador: Lesson[] = numbered([
  {
    id: 'atrapa-la-manzana-pro', title: 'Atrapa la manzana PRO', icon: '🍏',
    summary: 'Tu juego de la manzana, ahora con sorpresas.',
    blocks: [
      { label: 'número aleatorio entre 1 y 10', category: 'operators' },
      { label: '… y …', category: 'operators' },
      { label: '… o …', category: 'operators' },
      { label: '… = …', category: 'operators' },
    ],
    assets: ['manzana', 'cuenco'],
    reuses: ['atrapa-la-manzana', 'explota-globos', 'contrarreloj'],
  },
  {
    id: 'lluvia-de-estrellas', title: 'Lluvia de estrellas', icon: '🌠',
    summary: 'Caen muchas estrellas: atrápalas con el cohete.',
    blocks: [
      { label: 'crear clon de mí mismo', category: 'control' },
      { label: 'al comenzar como clon', category: 'control' },
      { label: 'eliminar este clon', category: 'control' },
    ],
    assets: ['estrella', 'cohete'],
    reuses: ['atrapa-la-manzana', 'explota-globos'],
  },
  {
    id: 'pong', title: 'Pong', icon: '🏓',
    summary: 'La pelota rebota en tu paleta. ¡No la dejes caer!',
    blocks: [
      { label: '… > …', category: 'operators' },
      { label: '… < …', category: 'operators' },
      addToVar('vidas', '-1'),
      { label: 'vidas', category: 'variables' },
    ],
    assets: ['pelota', 'paleta'],
    reuses: ['no-toques-el-borde', 'atrapa-al-raton'],
  },
  {
    id: 'dino-corredor', title: 'Dino corredor', icon: '🦖',
    summary: 'Como el juego del dinosaurio: salta las rocas que vienen.',
    blocks: [
      { label: 'deslizar en 2 segs a x: -240 y: -120', category: 'motion' },
      { label: 'crear clon de mí mismo', category: 'control', introducedIn: 'lluvia-de-estrellas' },
      { label: 'cambiar y por 10', category: 'motion', introducedIn: 'salta-la-roca' },
      { label: '¿tocando Rocas?', category: 'sensing', introducedIn: 'atrapa-la-manzana' },
    ],
    assets: ['dinosaurio', 'rocas', 'desierto'],
    reuses: ['salta-la-roca'],
  },
  {
    id: 'naves', title: 'Naves espaciales', icon: '🛸',
    summary: 'Mueve el cohete y dispara rayos a los robots.',
    blocks: [
      { label: '¿tecla espacio presionada?', category: 'sensing' },
      { label: 'cambiar x por 10', category: 'motion' },
      { label: 'crear clon de Rayo', category: 'control', introducedIn: 'lluvia-de-estrellas' },
      { label: 'eliminar este clon', category: 'control', introducedIn: 'lluvia-de-estrellas' },
    ],
    assets: ['cohete', 'robot', 'rayo', 'espacio'],
    reuses: ['lluvia-de-estrellas'],
  },
  {
    id: 'quiz', title: 'Quiz de preguntas', icon: '❓',
    summary: 'Escribe tus propias preguntas y el gato te las hace.',
    blocks: [
      { label: 'preguntar … y esperar', category: 'sensing' },
      { label: 'respuesta', category: 'sensing' },
      { label: 'añadir … a preguntas', category: 'variables' },
    ],
    assets: ['gato'],
    reuses: ['explota-globos', 'pez-hambriento'],
  },
  {
    id: 'laberinto-niveles', title: 'Laberinto con niveles', icon: '🏰',
    summary: 'Un laberinto con un nivel nuevo cada vez.',
    blocks: [
      { label: 'definir siguiente nivel', category: 'myblocks' },
      { label: 'siguiente nivel', category: 'myblocks' },
      { label: 'cambiar fondo a Playa', category: 'looks', introducedIn: 'cambio-de-escenario' },
    ],
    assets: ['murcielago'],
    reuses: ['laberinto', 'cambio-de-escenario', 'mi-primer-cuento'],
  },
  {
    id: 'vuela-el-loro', title: 'Flappy loro', icon: '🦜',
    summary: 'Como Flappy Bird: el loro aletea y esquiva obstáculos.',
    blocks: [
      addToVar('velocidad y', '-1'),
      { label: 'cambiar y por velocidad y', category: 'motion', introducedIn: 'salta-la-roca' },
      { label: 'crear clon de mí mismo', category: 'control', introducedIn: 'lluvia-de-estrellas' },
      { label: 'definir aletear', category: 'myblocks', introducedIn: 'laberinto-niveles' },
    ],
    assets: ['loro'],
    reuses: ['salta-la-roca', 'lluvia-de-estrellas', 'contrarreloj'],
  },
  {
    id: 'snake', title: 'Snake', icon: '🐍',
    summary: 'La serpiente come manzanas y crece. ¡No te muerdas!',
    blocks: [
      { label: 'largo', category: 'variables', introducedIn: 'pong' },
      addToVar('largo', '1'),
      { label: 'crear clon de mí mismo', category: 'control', introducedIn: 'lluvia-de-estrellas' },
      { label: 'apuntar en dirección 90', category: 'motion', introducedIn: 'teclas-magicas' },
    ],
    assets: ['serpiente', 'manzana'],
    reuses: ['teclas-magicas', 'atrapa-la-manzana', 'explota-globos'],
  },
]);
