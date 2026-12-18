import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../../middleware/auth';
import {
  createEventeeReminder,
  deleteEventeeReminder,
  listEventeeReminders,
} from './reminders.service';

export const remindersRouter = Router();

function readParam(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] ?? '';
  }
  return param ?? '';
}

remindersRouter.use(requireAuth);

remindersRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reminder = await createEventeeReminder({
      ...req.body,
      eventeeId: req.user!.id,
    });
    res.status(201).json({ reminder });
  } catch (err) {
    next(err);
  }
});

remindersRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reminders = await listEventeeReminders(req.user!.id);
    res.status(200).json({ reminders });
  } catch (err) {
    next(err);
  }
});

remindersRouter.delete('/:reminderId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reminderId = readParam(req.params.reminderId);
    const result = await deleteEventeeReminder(reminderId, req.user!.id);
    res.status(200).json({ result });
  } catch (err) {
    next(err);
  }
});