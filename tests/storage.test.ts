import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canSaveProgress, CANNOT_SAVE_TEXT, storageOf, warnIfCannotSave } from '../src/lib/storage.ts';

/** In-memory Storage-like object; `fail` makes one method throw. */
function fakeStorage(fail?: { method: 'getItem' | 'setItem' | 'removeItem'; error: Error }) {
  const data = new Map<string, string>();
  const guard = (method: string) => {
    if (fail?.method === method) throw fail.error;
  };
  return {
    data,
    getItem(key: string) {
      guard('getItem');
      return data.has(key) ? data.get(key)! : null;
    },
    setItem(key: string, value: string) {
      guard('setItem');
      data.set(key, String(value));
    },
    removeItem(key: string) {
      guard('removeItem');
      data.delete(key);
    },
  };
}

const domError = (name: string) => Object.assign(new Error(name), { name });

test('a working storage can save and is left exactly as it was', () => {
  const storage = fakeStorage();
  storage.data.set('aprende-scratch:progress', '{"a":2}');
  assert.equal(canSaveProgress(storage), true);
  assert.deepEqual([...storage.data], [['aprende-scratch:progress', '{"a":2}']]);
});

test('no storage at all cannot save', () => {
  assert.equal(canSaveProgress(null), false);
  assert.equal(canSaveProgress(undefined), false);
});

test('a storage that throws on getItem cannot save', () => {
  const storage = fakeStorage({ method: 'getItem', error: domError('SecurityError') });
  assert.equal(canSaveProgress(storage), false);
  assert.equal(storage.data.size, 0); // The probe is cleaned up.
});

test('a storage that throws on setItem cannot save', () => {
  const storage = fakeStorage({ method: 'setItem', error: domError('SecurityError') });
  assert.equal(canSaveProgress(storage), false);
  assert.equal(storage.data.size, 0);
});

test('a full storage (QuotaExceededError) cannot save', () => {
  const storage = fakeStorage({ method: 'setItem', error: domError('QuotaExceededError') });
  storage.data.set('aprende-scratch:progress', '{"a":3}');
  assert.equal(canSaveProgress(storage), false);
  assert.deepEqual([...storage.data], [['aprende-scratch:progress', '{"a":3}']]);
});

test('a storage that throws on removeItem can still save and keeps other keys', () => {
  // Pins the nested try/catch in the finally block: the probe cannot be
  // removed, but the write and the read back worked, so progress can be saved.
  const storage = fakeStorage({ method: 'removeItem', error: domError('SecurityError') });
  storage.data.set('aprende-scratch:progress', '{"a":1}');
  let result: boolean | undefined;
  assert.doesNotThrow(() => {
    result = canSaveProgress(storage);
  });
  assert.equal(result, true);
  assert.equal(storage.data.get('aprende-scratch:progress'), '{"a":1}');
});

test('a storage that silently drops writes cannot save', () => {
  const storage = { getItem: () => null, setItem() {}, removeItem() {} };
  assert.equal(canSaveProgress(storage), false);
});

test('storageOf returns null when reading localStorage throws', () => {
  const blocked = {
    get localStorage(): never {
      throw domError('SecurityError');
    },
  };
  assert.equal(storageOf(blocked), null);
  assert.equal(storageOf({}), null);
  const storage = fakeStorage();
  assert.equal(storageOf({ localStorage: storage }), storage);
});

test('the cat says the exact warning', () => {
  assert.equal(CANNOT_SAVE_TEXT, 'No puedo guardar tus estrellas aquí');
});

/**
 * Fake window + document: records the events dispatched on the document and
 * lets the test fire DOMContentLoaded (document) and load (window).
 */
function fakeWindow(readyState: DocumentReadyState, localStorage?: ReturnType<typeof fakeStorage> | null) {
  type Entry = { type: string; fn: () => void; once: boolean };
  const said: { type: string; detail: unknown }[] = [];
  const listen = (list: Entry[]) => (type: string, fn: () => void, options?: { once?: boolean }) => {
    list.push({ type, fn, once: Boolean(options?.once) });
  };
  const fire = (list: Entry[], type: string) => {
    for (const entry of [...list]) {
      if (entry.type !== type) continue;
      if (entry.once) list.splice(list.indexOf(entry), 1);
      entry.fn();
    }
  };
  const docListeners: Entry[] = [];
  const winListeners: Entry[] = [];
  const document = {
    readyState,
    addEventListener: listen(docListeners),
    dispatchEvent(event: Event) {
      said.push({ type: event.type, detail: (event as CustomEvent).detail });
      return true;
    },
  };
  const win = {
    document,
    addEventListener: listen(winListeners),
    ...(localStorage === null ? {} : { localStorage: localStorage ?? fakeStorage() }),
  };
  return {
    win,
    said,
    listeners: () => docListeners.length + winListeners.length,
    domContentLoaded: () => fire(docListeners, 'DOMContentLoaded'),
    load: () => fire(winListeners, 'load'),
  };
}

const warning = { type: 'cat-helper:say', detail: 'No puedo guardar tus estrellas aquí' };

test('warnIfCannotSave stays quiet when progress can be saved', () => {
  const page = fakeWindow('loading');
  assert.equal(warnIfCannotSave(page.win), false);
  page.domContentLoaded();
  page.load();
  assert.deepEqual(page.said, []);
  assert.equal(page.listeners(), 0);
});

test('warnIfCannotSave waits for DOMContentLoaded, then the cat says it once', () => {
  const page = fakeWindow('loading', fakeStorage({ method: 'setItem', error: domError('SecurityError') }));
  assert.equal(warnIfCannotSave(page.win), true);
  assert.deepEqual(page.said, []);
  page.domContentLoaded();
  assert.deepEqual(page.said, [warning]);
  page.domContentLoaded();
  page.load();
  assert.deepEqual(page.said, [warning]);
});

test('warnIfCannotSave from a module script (interactive) still waits for DOMContentLoaded', () => {
  // Module scripts run while readyState is "interactive", before
  // DOMContentLoaded: the listener of the cat may not be attached yet.
  const page = fakeWindow('interactive', fakeStorage({ method: 'setItem', error: domError('QuotaExceededError') }));
  assert.equal(warnIfCannotSave(page.win), true);
  assert.deepEqual(page.said, []);
  page.domContentLoaded();
  assert.deepEqual(page.said, [warning]);
});

test('warnIfCannotSave after DOMContentLoaded already fired says it at load', () => {
  const page = fakeWindow('interactive', null); // No localStorage at all.
  assert.equal(warnIfCannotSave(page.win), true);
  page.load();
  assert.deepEqual(page.said, [warning]);
});

test('warnIfCannotSave on a loaded document says it right away, once', () => {
  const blocked = {
    get localStorage(): never {
      throw domError('SecurityError');
    },
  };
  const page = fakeWindow('complete', null);
  const win = Object.defineProperties(page.win, Object.getOwnPropertyDescriptors(blocked));
  assert.equal(warnIfCannotSave(win), true);
  assert.deepEqual(page.said, [warning]);
  page.domContentLoaded();
  page.load();
  assert.deepEqual(page.said, [warning]);
});
