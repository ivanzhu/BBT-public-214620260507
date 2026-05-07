import { Router } from 'express';
import { Store } from '../domain/store';
import { createSnapshot } from '../services/governance';

export function governanceRouter(store: Store): Router {
  const router = Router();

  router.post('/snapshot', (req, res) => {
    const label = typeof req.body?.label === 'string' ? req.body.label : 'manual';
    res.status(201).json(createSnapshot(store, label));
  });

  router.get('/stats', (_req, res) => {
    res.json({
      users: store.users.length,
      reservations: store.reservations.length,
      carpools: store.carpoolOrders.length,
      messages: store.messages.length,
      snapshots: store.snapshots.length,
    });
  });

  return router;
}
