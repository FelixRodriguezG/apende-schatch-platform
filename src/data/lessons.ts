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
 */
export type BlockPart = string | { input: string } | { icon: string; name: string } | { hex: string };

/** A block the child adds to the script in one step. */
export interface ScriptBlock {
  id: string;
  shape: BlockShape;
  category: BlockCategory;
  parts: BlockPart[];
  /** Id of the C-block this block goes inside; otherwise it goes under the script. */
  inside?: string;
}

/**
 * What the stage shows after a step (the costumes are approximate drawings).
 * Costume scenes: still, blink, two-costumes, dance. Motion scenes move the
 * main sprite: `left` stands at the left, `walk` glides to the right, `hop`
 * jumps there with pauses, `return` comes back to the centre, `turn` turns
 * ↻ a little, `bounce` goes and comes back (upside down, as in Scratch) and
 * `arrows` walks the four arrow-key directions.
 */
export interface StageView {
  scene:
    | 'still' | 'blink' | 'two-costumes' | 'dance'
    | 'left' | 'walk' | 'hop' | 'return' | 'turn' | 'bounce' | 'arrows';
  /** Short tag drawn on the stage, such as "💨 ¡zas!". */
  badge?: string;
  /** Description of the stage for screen readers. */
  label: string;
  /** "En el escenario verás" text under the stage. */
  see: string;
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
const flagBlock: ScriptBlock = {
  id: 'flag', shape: 'hat', category: 'events', parts: ['al hacer clic en', { icon: '🏁', name: 'bandera verde' }],
};
const moveBlock = (id: string, steps: string, inside?: string): ScriptBlock =>
  ({ id, shape: 'stack', category: 'motion', parts: ['mover', { input: steps }, 'pasos'], ...(inside ? { inside } : {}) });
const gotoBlock = (x: string, y: string): ScriptBlock =>
  ({ id: 'goto', shape: 'stack', category: 'motion', parts: ['ir a x:', { input: x }, 'y:', { input: y }] });
const repeatBlock = (times: string): ScriptBlock =>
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
  },
  {
    id: 'crece-y-encoge', title: 'Crece y encoge', icon: '🦋',
    summary: 'La mariposa crece, encoge y cambia de color.',
    blocks: [
      { label: 'cambiar tamaño por 10', category: 'looks' },
      { label: 'cambiar efecto color por 25', category: 'looks' },
      repeat,
    ],
    assets: ['mariposa'],
  },
  {
    id: 'cambio-de-escenario', title: 'Cambio de escenario', icon: '🏞️',
    summary: 'Cambia el fondo: ¡del bosque a la playa!',
    blocks: [
      { label: 'cambiar fondo a Playa', category: 'looks' },
      wait,
    ],
    assets: ['bosque', 'playa'],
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
  },
  {
    id: 'pez-hambriento', title: 'Pez hambriento', icon: '🐟',
    summary: 'El pez come, pero si toca el cangrejo… ¡cuidado!',
    blocks: [
      { label: 'si … si no', category: 'control' },
      { label: '¿tocando Cangrejo?', category: 'sensing', introducedIn: 'atrapa-la-manzana' },
    ],
    assets: ['pez', 'cangrejo'],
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
      addToVar('velocidad', '-1'),
      { label: 'cambiar y por velocidad', category: 'motion', introducedIn: 'salta-la-roca' },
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
      { label: 'largo', category: 'variables' },
      addToVar('largo', '1'),
      { label: 'crear clon de mí mismo', category: 'control', introducedIn: 'lluvia-de-estrellas' },
      { label: 'apuntar en dirección 90', category: 'motion', introducedIn: 'teclas-magicas' },
    ],
    assets: ['serpiente', 'manzana'],
    reuses: ['teclas-magicas', 'atrapa-la-manzana', 'explota-globos'],
  },
]);
