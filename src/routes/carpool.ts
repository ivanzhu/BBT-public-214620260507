import { Router } from 'express';
import { Store } from '../domain/store';
import { matchCarpoolCandidates, submitCarpoolOrder } from '../services/carpool';

export function carpoolRouter(store: Store): Router {
  const router = Router();

  router.post('/orders', (req, res) => {
    try {
      const created = submitCarpoolOrder(store, req.body ?? {});
      res.status(201).json(created);
    } catch (error) {
      handleError(res, error);
    }
  });

  router.post('/match', (req, res) => {
    try {
      const result = matchCarpoolCandidates(store, req.body ?? {});
      res.json(result);
    } catch (error) {
      handleError(res, error);
    }
  });

  return router;
}

function handleError(res: Parameters<Parameters<Router['post']>[1]>[1], error: unknown) {
  const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR';
  res.status(400).json({ error: message });
}
