import crypto from 'node:crypto';
import { Store } from '../domain/store';
import { Snapshot } from '../domain/types';

export function createSnapshot(store: Store, label: string): Snapshot {
  const snapshot: Snapshot = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    label,
    counts: {
      users: store.users.length,
      reservations: store.reservations.length,
      carpools: store.carpoolOrders.length,
      messages: store.messages.length,
    },
  };
  store.snapshots.push(snapshot);
  return snapshot;
}
