/** Stars earned per lesson id (0..3). Stored in the browser. */
export type Progress = Record<string, number>;

export type StopStatus = 'done' | 'now' | 'locked';

export interface MapState {
  stops: { id: string; status: StopStatus; stars: number }[];
  currentId: string | null;
  totalStars: number;
  maxStars: number;
}

export const STORAGE_KEY = 'aprende-scratch:progress';
/** Id of the last lesson opened, so the home page can resume its path. */
export const LAST_LESSON_KEY = 'aprende-scratch:last-lesson';
export const MAX_STARS_PER_LESSON = 3;

const clamp = (n: number) => Math.max(0, Math.min(MAX_STARS_PER_LESSON, Math.round(n)));

/** Reads stored progress; anything missing or malformed counts as no progress. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const out: Progress = {};
    for (const [id, value] of Object.entries(data)) {
      if (typeof value === 'number' && Number.isFinite(value)) out[id] = value;
    }
    return out;
  } catch {
    return {};
  }
}

/** Stars of a value that may come from corrupt storage: anything not a finite number counts as 0. */
const safeStars = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? clamp(n) : 0);

/** Stars earned in one lesson, always 0..3. */
export function lessonStars(progress: Progress, lessonId: string): number {
  return safeStars(progress[lessonId]);
}

/**
 * Records the stars earned in a lesson. Keeps the best result (never lowers
 * a higher stored value), clamps to 0..3 and leaves other lessons untouched.
 * Returns a new object; the given progress is not changed.
 */
export function saveStars(progress: Progress, lessonId: string, stars: number): Progress {
  return { ...progress, [lessonId]: Math.max(lessonStars(progress, lessonId), safeStars(stars)) };
}

/**
 * Lessons with at least one star are done, the first lesson without stars
 * is the current one, and every lesson after it stays locked.
 */
export function mapState(lessonIds: string[], progress: Progress): MapState {
  let currentId: string | null = null;
  let totalStars = 0;
  const stops = lessonIds.map((id) => {
    const stars = clamp(progress[id] ?? 0);
    let status: StopStatus;
    if (currentId === null && stars > 0) status = 'done';
    else if (currentId === null) {
      status = 'now';
      currentId = id;
    } else status = 'locked';
    const counted = status === 'done' ? stars : 0;
    totalStars += counted;
    return { id, status, stars: counted };
  });
  return { stops, currentId, totalStars, maxStars: lessonIds.length * MAX_STARS_PER_LESSON };
}
