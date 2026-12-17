import { mapState, type Progress } from './progress.ts';

export interface PathSummary {
  id: string;
  doneLessons: number;
  totalLessons: number;
  stars: number;
  maxStars: number;
}

export interface PathsOverview {
  paths: PathSummary[];
  /**
   * Path to suggest: the path of the last lesson played while it has lessons
   * left, else the first path, in difficulty order, with lessons left.
   */
  recommendedId: string | null;
  /** Lesson the "Seguir" button opens: the current lesson of the recommended path. */
  resume: { pathId: string; lessonId: string } | null;
  totalStars: number;
}

/**
 * Progress per path, plus which path and lesson to suggest next. Every path
 * stays open. `lastLessonId` is the last lesson opened, if known.
 */
export function pathSummaries(
  paths: { id: string; lessonIds: string[] }[],
  progress: Progress,
  lastLessonId: string | null = null,
): PathsOverview {
  let firstOpen: PathsOverview['resume'] = null;
  let lastPlayed: PathsOverview['resume'] = null;
  let totalStars = 0;
  const summaries = paths.map(({ id, lessonIds }) => {
    const state = mapState(lessonIds, progress);
    const doneLessons = state.stops.filter((s) => s.status === 'done').length;
    if (state.currentId !== null) {
      const here = { pathId: id, lessonId: state.currentId };
      firstOpen ??= here;
      if (lastLessonId !== null && lessonIds.includes(lastLessonId)) lastPlayed = here;
    }
    totalStars += state.totalStars;
    return {
      id,
      doneLessons,
      totalLessons: lessonIds.length,
      stars: state.totalStars,
      maxStars: state.maxStars,
    };
  });
  const resume = lastPlayed ?? firstOpen;
  return { paths: summaries, recommendedId: resume?.pathId ?? null, resume, totalStars };
}

/** One dot per lesson under an island: filled once the lesson is done. */
export type LessonDot = 'done' | 'todo';

/**
 * Lesson dots of an island, in lesson order: the first `doneLessons` are done
 * (done lessons always come first, see mapState), plus what a screen reader hears.
 */
export function lessonDots(
  summary: Pick<PathSummary, 'doneLessons' | 'totalLessons'>,
): { dots: LessonDot[]; label: string } {
  const total = summary.totalLessons;
  const done = Math.min(Math.max(summary.doneLessons, 0), total);
  return {
    dots: Array.from({ length: total }, (_, i): LessonDot => (i < done ? 'done' : 'todo')),
    label: `${done} de ${total} lecciones hechas`,
  };
}

/** A learner is returning once there is stored progress or a last lesson opened. */
export function isReturning(progress: Progress, lastLessonId: string | null): boolean {
  return Object.keys(progress).length > 0 || lastLessonId !== null;
}

/** Words of the "Seguir" button: the visible verb and what the 🔊 reads aloud. */
export function resumeCopy(
  lesson: { title: string; path: string },
  returning: boolean,
): { verb: string; speak: string } {
  return {
    verb: returning ? '¡Seguir!' : '¡Empezar!',
    speak: `${returning ? 'Sigue' : 'Empieza'} con ${lesson.title}, en ${lesson.path}.`,
  };
}

/**
 * What the home greeting 🔊 reads aloud. `island` is the title of the recommended
 * island (on a first visit, the easiest one), or null when every island is finished.
 */
export function greetingText(name: string, island: string | null, returning: boolean): string {
  const hello = `¡Hola, ${name}!`;
  if (island === null) return `${hello} ¡Terminaste todas las islas! Puedes repasar la que quieras.`;
  const choose = `${hello} Elige una isla para explorar.`;
  return returning
    ? `${choose} Te espera la isla ${island}.`
    : `${choose} Empieza por ${island}: es la más fácil. Cada isla es un poco más difícil que la anterior.`;
}
