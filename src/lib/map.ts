/** A point on a map, as percentages of the map area (0..100). */
export interface Point { x: number; y: number }

/** Stops per row of the winding road. */
const PER_ROW = 3;
const X_MIN = 14;
const X_MAX = 86;
const Y_BOTTOM = 80;
const Y_TOP = 20;
/** Every other column sits a bit higher or lower so the road winds. */
const WOBBLE = 5;

const round = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number) => Math.max(0, Math.min(100, n));

/**
 * Lays out `count` stops along a winding road that fits the map: rows of
 * three from the bottom up, going left to right, then right to left, and so on.
 * Stops in one column share their wobble, so rows keep their full distance.
 */
export function layoutStops(count: number): Point[] {
  const cols = Math.min(PER_ROW, count);
  const rows = Math.ceil(count / PER_ROW);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / PER_ROW);
    const inRow = i % PER_ROW;
    const col = row % 2 === 0 ? inRow : cols - 1 - inRow;
    const x = cols === 1 ? 50 : X_MIN + (col * (X_MAX - X_MIN)) / (cols - 1);
    const y = rows === 1 ? 50 : Y_BOTTOM - (row * (Y_BOTTOM - Y_TOP)) / (rows - 1);
    return { x: round(x), y: round(y + (col % 2 === 0 ? WOBBLE : -WOBBLE)) };
  });
}

/**
 * Smooth SVG path (0..100 viewBox) through every stop, in order: a
 * Catmull-Rom curve written as cubic Béziers. Empty for no stops.
 */
export function roadPath(stops: Point[]): string {
  if (stops.length === 0) return '';
  const pt = ({ x, y }: Point) => `${round(clamp(x))} ${round(clamp(y))}`;
  let d = `M${pt(stops[0])}`;
  for (let i = 0; i < stops.length - 1; i++) {
    const p0 = stops[i - 1] ?? stops[i];
    const p1 = stops[i];
    const p2 = stops[i + 1];
    const p3 = stops[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${pt(c1)}, ${pt(c2)}, ${pt(p2)}`;
  }
  return d;
}
