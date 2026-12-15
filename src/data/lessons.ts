/**
 * Lesson path shown on the adventure map.
 * Provisional list taken from the chosen design; T2 (curriculum) replaces it.
 */
export type BlockCategory =
  | 'motion' | 'looks' | 'sound' | 'events' | 'control'
  | 'sensing' | 'operators' | 'variables' | 'myblocks';

/** Spanish names of the Scratch categories, as the editor shows them. */
export const categoryNames: Record<BlockCategory, string> = {
  motion: 'Movimiento', looks: 'Apariencia', sound: 'Sonido', events: 'Eventos', control: 'Control',
  sensing: 'Sensores', operators: 'Operadores', variables: 'Variables', myblocks: 'Mis bloques',
};

export type BlockShape = 'hat' | 'stack' | 'c-block';

/** Piece of a drawn block: plain words, a white input bubble, or an icon read aloud by its name. */
export type BlockPart = string | { input: string } | { icon: string; name: string };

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
  id: string;
  number: number;
  title: string;
  icon: string;
  summary: string;
  blocks: LessonBlock[];
  /** Position of the stop on the map, as percentages of the map area. */
  map: { x: number; y: number };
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

export const lessons: Lesson[] = [
  {
    id: 'el-gato-camina', number: 1, title: 'El gato camina', icon: '🚶',
    summary: 'Haz que el gato camine por el escenario.',
    blocks: [
      { label: 'al hacer clic en 🏁', category: 'events' },
      { label: 'mover 10 pasos', category: 'motion' },
    ],
    map: { x: 8, y: 85 },
  },
  {
    id: 'otra-vez', number: 2, title: 'Otra vez y otra vez', icon: '🔁',
    summary: 'Repite pasos sin tener que ponerlos muchas veces.',
    blocks: [
      { label: 'mover 10 pasos', category: 'motion', introducedIn: 'el-gato-camina' },
      { label: 'repetir', category: 'control' },
    ],
    map: { x: 38, y: 70 },
  },
  {
    id: 'el-gato-baila', number: 3, title: '¡El gato baila!', icon: '💃',
    summary: 'Haz que el gato baile cambiando de disfraz muchas veces.',
    blocks: [
      { label: 'repetir', category: 'control', introducedIn: 'otra-vez' },
      { label: 'siguiente disfraz', category: 'looks' },
    ],
    map: { x: 62, y: 55 },
    guide: danceGuide,
  },
  {
    id: 'hablar-y-sonar', number: 4, title: 'Hablar y sonar', icon: '💬',
    summary: 'El gato dice hola y hace miau.',
    blocks: [
      { label: 'decir ¡Hola!', category: 'looks' },
      { label: 'tocar sonido Miau', category: 'sound' },
    ],
    map: { x: 88, y: 50 },
  },
  {
    id: 'toca-el-borde', number: 5, title: '¿Toca el borde?', icon: '🧱',
    summary: 'El gato rebota cuando llega al borde.',
    blocks: [
      { label: 'si … entonces', category: 'control' },
      { label: '¿tocando borde?', category: 'sensing' },
    ],
    map: { x: 50, y: 15 },
  },
  {
    id: 'cuenta-puntos', number: 6, title: 'Cuenta puntos', icon: '🏆',
    summary: 'Guarda los puntos del juego en una variable.',
    blocks: [
      { label: 'dar a puntos el valor 0', category: 'variables' },
      { label: 'sumar a puntos 1', category: 'variables' },
    ],
    map: { x: 15, y: 30 },
  },
];

/** Path through the map stops (SVG, 0..100 viewBox). */
export const mapPath =
  'M8 85 C 20 60, 30 90, 38 70 S 50 35, 62 55 S 80 80, 88 50 S 70 15, 50 15 S 20 20, 15 30';
