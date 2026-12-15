/**
 * Lesson path shown on the adventure map.
 * Provisional list taken from the chosen design; T2 (curriculum) replaces it.
 */
export type BlockCategory =
  | 'motion' | 'looks' | 'sound' | 'events' | 'control'
  | 'sensing' | 'operators' | 'variables' | 'myblocks';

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
}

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
