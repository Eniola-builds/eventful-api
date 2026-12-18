import { Router } from 'express';
import {
  handleBuyTicket,
  handleCreatorPayments,
  handleMockCheckout,
  handleMyTickets,
  handlePaystackWebhook,
  handleScanQr,
} from './tickets.controller';
import { requireAuth } from '../../middleware/auth';
import { requireCreator, requireEventee } from '../../middleware/roles';

export const ticketsRouter = Router();

ticketsRouter.post('/webhook/paystack', handlePaystackWebhook);
ticketsRouter.get('/mock-checkout/:reference', handleMockCheckout);

ticketsRouter.post('/events/:eventId/buy', requireAuth, requireEventee, handleBuyTicket);
ticketsRouter.get('/mine', requireAuth, requireEventee, handleMyTickets);

ticketsRouter.post('/scan', requireAuth, requireCreator, handleScanQr);
ticketsRouter.get('/payments', requireAuth, requireCreator, handleCreatorPayments);