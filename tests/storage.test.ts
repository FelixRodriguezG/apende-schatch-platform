import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canSaveProgress, CANNOT_SAVE_TEXT, storageOf } from '../src/lib/storage.ts';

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
