import { Router } from 'express';
import { Store } from '../domain/store';
import { login } from '../services/auth';

export function authRouter(store: Store): Router {
  const router = Router();

  router.post('/login', (req, res) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'username and password are required' });
    }
    const result = login(store, username, password);
    if (!result) {
      return res.status(401).json({ error: 'invalid credentials' });
    }
    res.json(result);
  });

  return router;
}
