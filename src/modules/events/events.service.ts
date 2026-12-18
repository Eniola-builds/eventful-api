import crypto from 'crypto';
import { AppError } from '../../middleware/errorHandler';
import { buildEventSharePayload } from './share.helper';

export interface EventRecord {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string; // ISO string
  priceNaira: number;
  capacity: number;
  creatorReminders: string[]; // e.g. ["1d", "1w"]
  applicantIds: string[];
  createdAt: string;
}

const eventsById = new Map<string, EventRecord>();

export function createEvent(input: {
  creatorId: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  priceNaira: number;
  capacity: number;
  creatorReminders?: string[];
}) {
  const id = crypto.randomUUID();
  const record: EventRecord = {
    id,
    creatorId: input.creatorId,
    title: input.title.trim(),
    description: input.description.trim(),
    venue: input.venue.trim(),
    startsAt: new Date(input.startsAt).toISOString(),
    priceNaira: input.priceNaira,
    capacity: input.capacity,
    creatorReminders: input.creatorReminders?.length ? input.creatorReminders : ['1d'],
    applicantIds: [],
    createdAt: new Date().toISOString(),
  };

  eventsById.set(id, record);
  return {
    ...record,
    share: buildEventSharePayload(record),
  };
}

export function listAllEvents() {
  return Array.from(eventsById.values()).map((ev) => ({
    ...ev,
    share: buildEventSharePayload(ev),
  }));
}

export function getEventById(eventId: string) {
  const ev = eventsById.get(eventId);
  if (!ev) {
    throw new AppError(404, 'Event not found.');
  }
  return {
    ...ev,
    share: buildEventSharePayload(ev),
  };
}

export function getCreatorEvents(creatorId: string) {
  return Array.from(eventsById.values())
    .filter((ev) => ev.creatorId === creatorId)
    .map((ev) => ({
      ...ev,
      share: buildEventSharePayload(ev),
    }));
}

export function applyToEvent(eventId: string, eventeeId: string) {
  const ev = eventsById.get(eventId);
  if (!ev) {
    throw new AppError(404, 'Event not found.');
  }

  if (!ev.applicantIds.includes(eventeeId)) {
    ev.applicantIds.push(eventeeId);
  }

  return {
    eventId: ev.id,
    applicantIds: ev.applicantIds,
  };
}

export function getEventeeEligibleEvents(eventeeId: string) {
  const now = Date.now();
  return Array.from(eventsById.values())
    .filter((ev) => new Date(ev.startsAt).getTime() >= now)
    .map((ev) => ({
      ...ev,
      hasApplied: ev.applicantIds.includes(eventeeId),
      share: buildEventSharePayload(ev),
    }));
}

export function updateCreatorReminders(eventId: string, creatorId: string, reminders: string[]) {
  const ev = eventsById.get(eventId);
  if (!ev) {
    throw new AppError(404, 'Event not found.');
  }
  if (ev.creatorId !== creatorId) {
    throw new AppError(403, 'Only the event creator can update event reminders.');
  }

  ev.creatorReminders = reminders;
  return ev;
}