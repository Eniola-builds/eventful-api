import { Router } from 'express';
import { handleGetCreatorAnalytics } from './analytics.controller';
import { requireAuth } from '../../middleware/auth';
import { requireCreator } from '../../middleware/roles';

export const analyticsRouter = Router();

analyticsRouter.get('/', requireAuth, requireCreator, handleGetCreatorAnalytics);