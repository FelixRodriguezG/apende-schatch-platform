/** The part of the Web Storage API the progress code uses. */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** What the Scratch Cat says when the stars cannot be saved in this browser. */
export const CANNOT_SAVE_TEXT = 'No puedo guardar tus estrellas aquí';

const PROBE_KEY = 'aprende-scratch:probe';

/**
 * The page's localStorage, or null when there is none or reading it throws
 * (a SecurityError when the browser blocks site data).
 */
export function storageOf(host: { readonly localStorage?: StorageLike }): StorageLike | null {
  try {
    return host.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Whether progress can be saved: writes, reads back and removes a probe key.
 * Blocked storage (SecurityError), a full one (QuotaExceededError) or one
 * that drops writes cannot save. Other keys are never touched.
 */
export function canSaveProgress(storage: StorageLike | null | undefined): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PROBE_KEY, '1');
    return storage.getItem(PROBE_KEY) === '1';
  } catch {
    return false;
  } finally {
    try {
      storage.removeItem(PROBE_KEY);
    } catch {
      // Nothing to clean up when storage is blocked.
    }
  }
}

/** The parts of `window` the storage warning uses. */
export interface WarnHost {
  readonly localStorage?: StorageLike;
  readonly document: Pick<Document, 'readyState' | 'addEventListener' | 'dispatchEvent'>;
  addEventListener(type: 'load', listener: () => void, options: { once: true }): void;
}

/**
 * When progress cannot be saved (blocked or full storage), the Scratch Cat
 * says {@link CANNOT_SAVE_TEXT} once per page load, by dispatching
 * `cat-helper:say` on the document (ReadAloud listens for it). Page scripts
 * are modules and run before DOMContentLoaded, when the cat's listener may not
 * be attached yet, so the event waits for DOMContentLoaded; on an already
 * loaded document it is sent right away, and `load` covers a call made after
 * DOMContentLoaded. Returns whether the warning was scheduled.
 */
export function warnIfCannotSave(win: WarnHost): boolean {
  if (canSaveProgress(storageOf(win))) return false;
  const { document } = win;
  let said = false;
  const say = () => {
    if (said) return;
    said = true;
    document.dispatchEvent(new CustomEvent('cat-helper:say', { detail: CANNOT_SAVE_TEXT }));
  };
  if (document.readyState === 'complete') {
    say();
  } else {
    document.addEventListener('DOMContentLoaded', say, { once: true });
    win.addEventListener('load', say, { once: true });
  }
  return true;
}
