import express from 'express';
import { createStore } from './domain/store';
import { authRouter } from './routes/auth';
import { carpoolRouter } from './routes/carpool';
import { governanceRouter } from './routes/governance';
import { healthRouter } from './routes/health';
import { messageRouter } from './routes/messages';
import { reservationRouter } from './routes/reservations';

export function createApp() {
  const store = createStore();
  const app = express();

  app.use(express.json({ limit: '1mb' }));
  app.use('/health', healthRouter());
  app.use('/api', authRouter(store));
  app.use('/api/reservations', reservationRouter(store));
  app.use('/api/carpool', carpoolRouter(store));
  app.use('/api/messages', messageRouter(store));
  app.use('/api/governance', governanceRouter(store));

  app.get('/api', (_req, res) => {
    res.json({
      domains: ['account-and-permissions', 'reservation-and-borrowing', 'carpool', 'messages', 'governance'],
    });
  });

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = err instanceof Error ? err.message : 'INTERNAL_ERROR';
    res.status(500).json({ error: message });
  });

  return app;
}
