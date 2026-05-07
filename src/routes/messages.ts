import { Router } from 'express';
import { Store } from '../domain/store';
import { recallMessage, sendMessage } from '../services/messages';

export function messageRouter(store: Store): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const { recipientId, title, body } = req.body ?? {};
    if (typeof recipientId !== 'string' || typeof title !== 'string' || typeof body !== 'string') {
      return res.status(400).json({ error: 'recipientId, title, and body are required' });
    }
    res.status(201).json(sendMessage(store, { recipientId, title, body }));
  });

  router.post('/:id/recall', (req, res) => {
    try {
      res.json(recallMessage(store, req.params.id));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      const status = message === 'MESSAGE_NOT_FOUND' ? 404 : 409;
      res.status(status).json({ error: message });
    }
  });

  return router;
}
