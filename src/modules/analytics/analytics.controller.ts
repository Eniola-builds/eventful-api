import { Request, Response, NextFunction } from 'express';
import { getCreatorAnalytics } from './analytics.service';

export async function handleGetCreatorAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = typeof req.query.eventId === 'string' ? req.query.eventId : undefined;
    const analytics = await getCreatorAnalytics(req.user!.id, eventId);
    return res.status(200).json({ analytics });
  } catch (err) {
    return next(err);
  }
}