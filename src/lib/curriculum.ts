import { assetById, type ScratchAsset } from '../data/assets.ts';
import type { Lesson } from '../data/lessons.ts';

interface PathLike { title: string; level: number; lessons: Lesson[] }

/** Every lesson in learning order: paths by difficulty, lessons in order. */
export function lessonOrder(paths: PathLike[]): Lesson[] {
  return [...paths].sort((a, b) => a.level - b.level).flatMap((path) => path.lessons);
}

/** Catalog entries of the Scratch sprites and backdrops a lesson uses. */
export function lessonAssets(lesson: Lesson): ScratchAsset[] {
  return lesson.assets.map(assetById);
}

/** "a", "a y b", "a, b y c". */
export function listText(items: string[]): string {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

/** "Usarás lo que construiste en: …" for lessons that build on earlier mini games. */
export function reuseText(lesson: Lesson, allLessons: Lesson[]): string | null {
  const titles = (lesson.reuses ?? []).map((id) => allLessons.find((l) => l.id === id)?.title ?? id);
  return titles.length ? `Usarás lo que construiste en: ${listText(titles)}` : null;
}

/**
 * "Usarás lo que aprendiste en la lección N." from the blocks' `introducedIn`.
 * Lessons of another path add its name: "la lección 3 y 5 de Iniciación".
 */
export function introducedText(lesson: Lesson, paths: PathLike[]): string | null {
  const ordered = [...paths].sort((a, b) => a.level - b.level);
  const own = ordered.find((path) => path.lessons.some((l) => l.id === lesson.id));
  const ids = new Set(lesson.blocks.flatMap((b) => (b.introducedIn ? [b.introducedIn] : [])));
  const groups = ordered.flatMap((path) => {
    const numbers = path.lessons.filter((l) => ids.has(l.id)).map((l) => l.number);
    if (numbers.length === 0) return [];
    return [`la lección ${listText(numbers.map(String))}${path === own ? '' : ` de ${path.title}`}`];
  });
  return groups.length ? `Usarás lo que aprendiste en ${listText(groups)}.` : null;
}
