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
