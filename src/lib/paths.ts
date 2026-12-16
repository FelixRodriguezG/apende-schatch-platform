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
  let first: PathsOverview['resume'] = null;
  let last: PathsOverview['resume'] = null;
  let totalStars = 0;
  const summaries = paths.map(({ id, lessonIds }) => {
    const state = mapState(lessonIds, progress);
    const doneLessons = state.stops.filter((s) => s.status === 'done').length;
    if (state.currentId !== null) {
      const here = { pathId: id, lessonId: state.currentId };
      first ??= here;
      if (lastLessonId !== null && lessonIds.includes(lastLessonId)) last = here;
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
  const resume = last ?? first;
  return { paths: summaries, recommendedId: resume?.pathId ?? null, resume, totalStars };
}
