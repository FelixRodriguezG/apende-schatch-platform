import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHold, HOLD_MS, MOVE_THRESHOLD_PX } from '../src/lib/hold.ts';

/** Manual clock: timers run only when the test advances time. */
function fakeTimers() {
  let now = 0;
  let nextId = 1;
  const pending = new Map<number, { at: number; fn: () => void }>();
  return {
    timers: {
      set(fn: () => void, ms: number) {
        const id = nextId++;
        pending.set(id, { at: now + ms, fn });
        return id;
      },
      clear(id: unknown) {
        pending.delete(id as number);
      },
    },
    tick(ms: number) {
      const end = now + ms;
      for (;;) {
        const due = [...pending.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        pending.delete(due[0]);
        now = due[1].at;
        due[1].fn();
      }
      now = end;
    },
    get pending() {
      return pending.size;
    },
  };
}

function setup() {
  const clock = fakeTimers();
  const log: string[] = [];
  const hold = createHold({
    timers: clock.timers,
    onStart: () => log.push('start'),
    onCancel: () => log.push('cancel'),
    onComplete: () => log.push('complete'),
  });
  return { clock, log, hold };
}

test('a hold lasts 2 seconds and moves at most 10px', () => {
  assert.equal(HOLD_MS, 2000);
  assert.equal(MOVE_THRESHOLD_PX, 10);
});

test('a hold completes after exactly 2000ms, not before', () => {
  const { clock, log, hold } = setup();
  hold.start(50, 50);
  assert.deepEqual(log, ['start']);
  assert.equal(hold.holding, true);
  clock.tick(1999);
  assert.deepEqual(log, ['start']);
  clock.tick(1);
  assert.deepEqual(log, ['start', 'complete']);
  assert.equal(hold.holding, false);
});

test('releasing early cancels and never completes', () => {
  const { clock, log, hold } = setup();
  hold.start(0, 0);
  clock.tick(1500);
  hold.cancel();
  clock.tick(5000);
  assert.deepEqual(log, ['start', 'cancel']);
  assert.equal(hold.holding, false);
  assert.equal(clock.pending, 0);
});

test('moving more than the threshold cancels; small moves do not', () => {
  const { clock, log, hold } = setup();
  hold.start(100, 100);
  hold.move(106, 108); // 10px away: still a hold
  clock.tick(1000);
  assert.deepEqual(log, ['start']);
  hold.move(111, 100); // 11px away: cancelled
  clock.tick(5000);
  assert.deepEqual(log, ['start', 'cancel']);
});

test('a keyboard hold (no position) ignores moves', () => {
  const { clock, log, hold } = setup();
  hold.start();
  hold.move(500, 500);
  clock.tick(2000);
  assert.deepEqual(log, ['start', 'complete']);
});

test('a hold completes only once: repeated starts and late cancels do nothing', () => {
  const { clock, log, hold } = setup();
  hold.start(0, 0);
  clock.tick(1000);
  hold.start(0, 0); // keyboard auto-repeat: keeps the first timer
  clock.tick(1000);
  hold.cancel(); // release after completing
  clock.tick(5000);
  assert.deepEqual(log, ['start', 'complete']);
  assert.equal(clock.pending, 0);
});

test('cancel without a hold does nothing', () => {
  const { log, hold } = setup();
  hold.cancel();
  hold.move(100, 100);
  assert.deepEqual(log, []);
});

test('a second hold after a cancel works with a fresh 2000ms', () => {
  const { clock, log, hold } = setup();
  hold.start(0, 0);
  clock.tick(1900);
  hold.cancel();
  hold.start(0, 0);
  clock.tick(1999);
  assert.deepEqual(log, ['start', 'cancel', 'start']);
  clock.tick(1);
  assert.deepEqual(log, ['start', 'cancel', 'start', 'complete']);
});
