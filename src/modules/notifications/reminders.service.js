import crypto from 'crypto';
import { AppError } from '../../middleware/errorHandler';
import { getEventById } from '../events/events.service';
const remindersById = new Map();
export function createEventeeReminder(input) {
    // Ensure the event exists
    getEventById(input.eventId);
    const parsedTime = Date.parse(input.remindAt);
    if (Number.isNaN(parsedTime)) {
        throw new AppError(400, 'remindAt must be a valid date/time string.');
    }
    const reminder = {
        id: crypto.randomUUID(),
        eventId: input.eventId,
        eventeeId: input.eventeeId,
        remindAt: new Date(parsedTime).toISOString(),
        channel: input.channel || 'in-app',
        note: input.note?.trim(),
        createdAt: new Date().toISOString(),
    };
    remindersById.set(reminder.id, reminder);
    return reminder;
}
export function listEventeeReminders(eventeeId, eventId) {
    return Array.from(remindersById.values()).filter((r) => r.eventeeId === eventeeId && (!eventId || r.eventId === eventId));
}
export function deleteEventeeReminder(reminderId, eventeeId) {
    const existing = remindersById.get(reminderId);
    if (!existing) {
        throw new AppError(404, 'Reminder not found.');
    }
    if (existing.eventeeId !== eventeeId) {
        throw new AppError(403, 'You cannot delete another user’s reminder.');
    }
    remindersById.delete(reminderId);
    return { deleted: true, id: reminderId };
}
