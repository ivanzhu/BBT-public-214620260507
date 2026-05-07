import { Store } from '../domain/store';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export function resolveIdempotency<T>(store: Store, key: string, producer: () => T): T {
  const existing = store.idempotencyResults.get(key);
  if (existing) {
    const age = Date.now() - new Date(existing.createdAt).getTime();
    if (age <= TWENTY_FOUR_HOURS_MS) {
      return existing.payload as T;
    }
  }

  const payload = producer();
  store.idempotencyResults.set(key, { createdAt: new Date().toISOString(), payload });
  return payload;
}
