/**
 * Press-and-hold gesture timing, free of the DOM so it can be tested.
 * The page wires pointer and key events to start / move / cancel.
 */

/** How long a hold lasts before it completes. */
export const HOLD_MS = 2000;
/** How far (px) the pointer may drift before the hold counts as a scroll or drag. */
export const MOVE_THRESHOLD_PX = 10;

export interface HoldTimers {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

export interface HoldOptions {
  onComplete(): void;
  onStart?(): void;
  onCancel?(): void;
  duration?: number;
  moveThreshold?: number;
  /** Defaults to setTimeout / clearTimeout. */
  timers?: HoldTimers;
}

export interface HoldController {
  /** Starts a hold; x/y come from a pointer, a keyboard hold passes none. Ignored while holding. */
  start(x?: number, y?: number): void;
  /** Cancels the hold when the pointer moved farther than the threshold from its start. */
  move(x: number, y: number): void;
  /** Ends the hold without completing it. Does nothing when not holding. */
  cancel(): void;
  readonly holding: boolean;
}

const defaultTimers: HoldTimers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

export function createHold(options: HoldOptions): HoldController {
  const { duration = HOLD_MS, moveThreshold = MOVE_THRESHOLD_PX, timers = defaultTimers } = options;
  let timer: unknown = null;
  let origin: { x: number; y: number } | null = null;

  const stop = () => {
    if (timer !== null) timers.clear(timer);
    timer = null;
    origin = null;
  };

  const cancel = () => {
    if (timer === null) return;
    stop();
    options.onCancel?.();
  };

  return {
    start(x, y) {
      if (timer !== null) return;
      origin = x === undefined || y === undefined ? null : { x, y };
      timer = timers.set(() => {
        timer = null;
        origin = null;
        options.onComplete();
      }, duration);
      options.onStart?.();
    },
    move(x, y) {
      if (timer === null || !origin) return;
      if (Math.hypot(x - origin.x, y - origin.y) > moveThreshold) cancel();
    },
    cancel,
    get holding() {
      return timer !== null;
    },
  };
}
