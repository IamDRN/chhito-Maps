import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';

import { adminRouter } from './routes/admin';
import { healthRouter } from './routes/health';
import { pilotFeedbackRouter } from './routes/pilotFeedback';
import { shortcutsRouter } from './routes/shortcuts';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  app.use('/health', healthRouter);
  app.use('/shortcuts', shortcutsRouter);
  app.use('/pilot-feedback', pilotFeedbackRouter);
  app.use('/admin', adminRouter);

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof ZodError) {
      res.status(400).json({ error: 'Validation error', issues: error.issues });
      return;
    }

    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
