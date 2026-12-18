import express, { Request, Response } from 'express';
import { apiLimiter } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { eventsRouter } from './modules/events/events.routes';
import { ticketsRouter } from './modules/tickets/tickets.routes';
import { remindersRouter } from './modules/notifications/reminders.routes';
import { analyticsRouter } from './modules/analytics/analytics.routes';
import { handlePaystackWebhook } from './modules/tickets/tickets.controller';

export function createApp() {
  const app = express();

  // Paystack webhook must receive raw body for HMAC signature verification
  app.post(
    '/api/tickets/webhook/paystack',
    express.raw({ type: 'application/json' }),
    handlePaystackWebhook
  );

  app.use(express.json());
  app.use('/api', apiLimiter);

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', service: 'eventful-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/tickets', ticketsRouter);
  app.use('/api/reminders', remindersRouter);
  app.use('/api/analytics', analyticsRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use(errorHandler);

  return app;
}