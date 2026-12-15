import { animacion, creador, iniciacion, juegos, type BlockCategory, type Lesson } from './lessons.ts';

/**
 * Learning paths, in order of difficulty. All of them are open; the level
 * tells how hard each one is.
 */
export interface LearningPath {
  id: string;
  title: string;
  icon: string;
  level: 1 | 2 | 3 | 4;
  /** Scratch category whose color tints the island. */
  color: BlockCategory;
  description: string;
  lessons: Lesson[];
  /** Position of the island on the welcome map, as percentages. */
  map: { x: number; y: number };
}

export const paths: LearningPath[] = [
  {
    id: 'iniciacion', title: 'Iniciación', icon: '🐣', level: 1, color: 'motion',
    description: 'Mueve al gato y repite pasos.',
    lessons: iniciacion, map: { x: 14, y: 70 },
  },
  {
    id: 'animacion', title: 'Animación', icon: '🎨', level: 2, color: 'looks',
    description: 'Disfraces, sonidos, música y diálogos.',
    lessons: animacion, map: { x: 38, y: 34 },
  },
  {
    id: 'juegos', title: 'Juegos', icon: '🎮', level: 3, color: 'sensing',
    description: 'Mini juegos con si…entonces, sensores y puntos.',
    lessons: juegos, map: { x: 64, y: 68 },
  },
  {
    id: 'creador', title: 'Creador', icon: '🚀', level: 4, color: 'myblocks',
    description: 'Juegos más grandes con lo que ya construiste.',
    lessons: creador, map: { x: 86, y: 28 },
  },
];

/** Dashed road joining the islands (SVG, 0..100 viewBox). */
export const islandsPath = 'M14 72 C 26 58, 30 45, 38 40 S 58 74, 64 66 S 80 30, 86 28';
