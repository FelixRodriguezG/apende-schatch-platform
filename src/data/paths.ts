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
    lessons: iniciacion, map: { x: 14, y: 69 },
  },
  {
    id: 'animacion', title: 'Animación', icon: '🎨', level: 2, color: 'looks',
    description: 'Disfraces, sonidos, música y diálogos.',
    lessons: animacion, map: { x: 38, y: 34 },
  },
  {
    id: 'juegos', title: 'Juegos', icon: '🎮', level: 3, color: 'sensing',
    description: 'Mini juegos con si…entonces, sensores y puntos.',
    lessons: juegos, map: { x: 64, y: 67 },
  },
  {
    id: 'creador', title: 'Creador', icon: '🚀', level: 4, color: 'myblocks',
    description: 'Juegos más grandes con lo que ya construiste.',
    lessons: creador, map: { x: 86, y: 31 },
  },
];

/**
 * Dashed road joining the islands (SVG, 0..100 viewBox over the welcome map).
 * Each leg starts and ends under a land, below that island's 🔊, and climbs
 * in the gap between two columns (x 27.5 and 75.6), clear of every title and
 * row of lesson dots. Move it together with the `map` positions above.
 */
export const islandsPath =
  'M14 62 C 23 66, 27.5 58, 27.5 46 C 27.5 34, 30 27, 38 26 C 46 25, 52 32, 53 44 ' +
  'C 54 56, 58 61, 64 61 C 70 61, 75.6 65, 75.6 52 C 75.6 40, 76 30, 84 24';
