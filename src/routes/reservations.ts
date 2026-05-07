import { Router } from 'express';
import { Store } from '../domain/store';
import { approveReservation, createReservation, transitionReservation } from '../services/reservations';

export function reservationRouter(store: Store): Router {
  const router = Router();

  router.post('/', (req, res) => {
    try {
      const created = createReservation(store, req.body ?? {});
      res.status(201).json(created);
    } catch (error) {
      handleReservationError(res, error);
    }
  });

  router.post('/:id/approve', (req, res) => {
    try {
      const approved = approveReservation(store, req.params.id, String(req.body?.approvalNote ?? 'approved'));
      res.json(approved);
    } catch (error) {
      handleReservationError(res, error);
    }
  });

  router.post('/:id/transition', (req, res) => {
    try {
      const nextState = req.body?.state;
      if (typeof nextState !== 'string') {
        return res.status(400).json({ error: 'state is required' });
      }
      const transitioned = transitionReservation(store, req.params.id, nextState as any);
      res.json(transitioned);
    } catch (error) {
      handleReservationError(res, error);
    }
  });

  return router;
}

function handleReservationError(res: Parameters<Parameters<Router['post']>[1]>[1], error: unknown) {
  const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR';
  const status =
    message === 'USER_NOT_FOUND' ? 404 :
    message === 'CREDIT_BLOCKED' ? 403 :
    message === 'RESERVATION_NOT_FOUND' ? 404 :
    message === 'INVALID_STATE' || message === 'INVALID_STATE_TRANSITION' ? 409 :
    400;
  res.status(status).json({ error: message });
}
