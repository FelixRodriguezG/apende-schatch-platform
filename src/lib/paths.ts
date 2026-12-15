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
  /** First path, in difficulty order, that has lessons left to play. */
  recommendedId: string | null;
  totalStars: number;
}

/** Progress per path, plus which path to suggest next. Every path stays open. */
export function pathSummaries(
  paths: { id: string; lessonIds: string[] }[],
  progress: Progress,
): PathsOverview {
  let recommendedId: string | null = null;
  let totalStars = 0;
  const summaries = paths.map(({ id, lessonIds }) => {
    const state = mapState(lessonIds, progress);
    const doneLessons = state.stops.filter((s) => s.status === 'done').length;
    if (recommendedId === null && state.currentId !== null) recommendedId = id;
    totalStars += state.totalStars;
    return {
      id,
      doneLessons,
      totalLessons: lessonIds.length,
      stars: state.totalStars,
      maxStars: state.maxStars,
    };
  });
  return { paths: summaries, recommendedId, totalStars };
}
