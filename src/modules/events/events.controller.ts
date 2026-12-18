import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  applyToEvent,
  createEvent,
  getCreatorEvents,
  getEventById,
  listAllEvents,
  updateCreatorReminders,
} from './events.service';

const createEventSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  startsAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid startsAt date'),
  priceNaira: z.number().finite().nonnegative(),
  capacity: z.number().int().positive(),
  creatorReminders: z.array(z.string()).optional(),
});

function readParam(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] ?? '';
  }
  return param ?? '';
}

export async function handleListEvents(_req: Request, res: Response, next: NextFunction) {
  try {
    const events = await listAllEvents();
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function handleMyCreatedEvents(req: Request, res: Response, next: NextFunction) {
  try {
    const events = await getCreatorEvents(req.user!.id);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function handleEligibleEvents(req: Request, res: Response, next: NextFunction) {
  try {
    const events = await listAllEvents();
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function handleGetEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = readParam(req.params.eventId);
    const event = await getEventById(eventId);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function handleCreateEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid event payload',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const event = await createEvent({
      ...parsed.data,
      creatorId: req.user!.id,
    });
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function handleApplyEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = readParam(req.params.eventId);
    const result = await applyToEvent(eventId, req.user!.id);
    res.status(200).json({ result });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateCreatorReminders(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = readParam(req.params.eventId);
    const result = await updateCreatorReminders(eventId, req.user!.id, req.body);
    res.status(200).json({ result });
  } catch (err) {
    next(err);
  }
}