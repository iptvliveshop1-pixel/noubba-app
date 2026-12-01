type AttemptRecord = {
  failures: number;
  lockedUntil: number;
};

const attemptStore = new Map<string, AttemptRecord>();

export function checkPinLockout(key: string): { locked: boolean; retryAfterSec: number } {
  const rec = attemptStore.get(key);
  if (!rec) return { locked: false, retryAfterSec: 0 };
  const now = Date.now();
  if (rec.lockedUntil > now) {
    return { locked: true, retryAfterSec: Math.ceil((rec.lockedUntil - now) / 1000) };
  }
  if (rec.lockedUntil !== 0 && rec.lockedUntil <= now) {
    attemptStore.delete(key);
  }
  return { locked: false, retryAfterSec: 0 };
}

export function recordPinFailure(key: string): void {
  const rec = attemptStore.get(key) || { failures: 0, lockedUntil: 0 };
  const nextFailures = rec.failures + 1;
  // Lock for 15 minutes after 5 wrong PIN attempts
  const lockedUntil = nextFailures >= 5 ? Date.now() + 15 * 60 * 1000 : 0;
  attemptStore.set(key, { failures: nextFailures, lockedUntil });
}

export function clearPinFailures(key: string): void {
  attemptStore.delete(key);
}