import { Router } from 'express';
import {
  handleApplyEvent,
  handleCreateEvent,
  handleEligibleEvents,
  handleGetEvent,
  handleListEvents,
  handleMyCreatedEvents,
  handleUpdateCreatorReminders,
} from './events.controller';
import { requireAuth } from '../../middleware/auth';
import { requireCreator, requireEventee } from '../../middleware/roles';

export const eventsRouter = Router();

eventsRouter.get('/', handleListEvents);
eventsRouter.get('/mine', requireAuth, requireCreator, handleMyCreatedEvents);
eventsRouter.get('/eligible', requireAuth, requireEventee, handleEligibleEvents);
eventsRouter.get('/:eventId', handleGetEvent);

eventsRouter.post('/', requireAuth, requireCreator, handleCreateEvent);
eventsRouter.post('/:eventId/apply', requireAuth, requireEventee, handleApplyEvent);
eventsRouter.patch('/:eventId/reminders', requireAuth, requireCreator, handleUpdateCreatorReminders);