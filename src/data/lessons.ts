/**
 * Curriculum (odd/tasks/aprende-scratch.md, L29): the lessons of each path,
 * in order. Each lesson builds on the ones before it; `introducedIn` and
 * `reuses` point back to earlier lessons. Map positions are computed from the
 * order (src/lib/map.ts); Scratch sprites and backdrops come from ./assets.ts.
 */
export type BlockCategory =
  | 'motion' | 'looks' | 'sound' | 'events' | 'control'
  | 'sensing' | 'operators' | 'variables' | 'myblocks';

/** Spanish names of the Scratch categories, as the editor shows them. */
export const categoryNames: Record<BlockCategory, string> = {
  motion: 'Movimiento', looks: 'Apariencia', sound: 'Sonido', events: 'Eventos', control: 'Control',
  sensing: 'Sensores', operators: 'Operadores', variables: 'Variables', myblocks: 'Mis bloques',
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

/** What the stage shows after a step (the costumes are approximate drawings). */
export interface StageView {
  scene: 'still' | 'blink' | 'two-costumes' | 'dance';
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
  },
  {
    id: 'otra-vez', title: 'Otra vez y otra vez', icon: '🔁',
    summary: 'Repite pasos sin ponerlos muchas veces.',
    blocks: [
      { label: 'repetir', category: 'control' },
      move,
    ],
    assets: ['gato'],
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
  },
  {
    id: 'espera-un-poco', title: 'Espera un poco', icon: '⏱️',
    summary: 'Haz pausas para ir más despacio.',
    blocks: [
      { label: 'esperar 1 segundos', category: 'control' },
      repeat,
    ],
    assets: ['gato'],
  },
  {
    id: 'teclas-magicas', title: 'Teclas mágicas', icon: '⌨️',
    summary: 'Mueve al gato con las flechas. Juego: Paseo con flechas.',
    blocks: [
      { label: 'al presionar tecla flecha derecha', category: 'events' },
      move,
      { label: 'girar ↻ 15 grados', category: 'motion', introducedIn: 'gira-y-vuelve' },
    ],
    assets: ['gato'],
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
    id: 'quiz', title: 'Quiz de Scratch', icon: '❓',
    summary: 'El gato te hace preguntas. ¿Las aciertas?',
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
    id: 'vuela-el-loro', title: 'Vuela el loro', icon: '🦜',
    summary: 'El loro vuela y esquiva obstáculos.',
    blocks: [
      addToVar('velocidad', '-1'),
      { label: 'cambiar y por velocidad', category: 'motion', introducedIn: 'salta-la-roca' },
      { label: 'crear clon de mí mismo', category: 'control', introducedIn: 'lluvia-de-estrellas' },
      { label: 'definir aletear', category: 'myblocks', introducedIn: 'laberinto-niveles' },
    ],
    assets: ['loro'],
    reuses: ['salta-la-roca', 'lluvia-de-estrellas', 'contrarreloj'],
  },
]);
