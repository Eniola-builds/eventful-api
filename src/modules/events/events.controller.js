import { applyToEvent, createEvent, getCreatorEvents, getEventById, listAllEvents, updateCreatorReminders, } from './events.service';
function readParam(param) {
    if (Array.isArray(param)) {
        return param[0] ?? '';
    }
    return param ?? '';
}
export async function handleListEvents(_req, res, next) {
    try {
        const events = await listAllEvents();
        res.status(200).json({ events });
    }
    catch (err) {
        next(err);
    }
}
export async function handleMyCreatedEvents(req, res, next) {
    try {
        const events = await getCreatorEvents(req.user.id);
        res.status(200).json({ events });
    }
    catch (err) {
        next(err);
    }
}
export async function handleEligibleEvents(req, res, next) {
    try {
        const events = await listAllEvents();
        res.status(200).json({ events });
    }
    catch (err) {
        next(err);
    }
}
export async function handleGetEvent(req, res, next) {
    try {
        const eventId = readParam(req.params.eventId);
        const event = await getEventById(eventId);
        res.status(200).json({ event });
    }
    catch (err) {
        next(err);
    }
}
export async function handleCreateEvent(req, res, next) {
    try {
        const event = await createEvent({
            ...req.body,
            creatorId: req.user.id,
        });
        res.status(201).json({ event });
    }
    catch (err) {
        next(err);
    }
}
export async function handleApplyEvent(req, res, next) {
    try {
        const eventId = readParam(req.params.eventId);
        const result = await applyToEvent(eventId, req.user.id);
        res.status(200).json({ result });
    }
    catch (err) {
        next(err);
    }
}
export async function handleUpdateCreatorReminders(req, res, next) {
    try {
        const eventId = readParam(req.params.eventId);
        const result = await updateCreatorReminders(eventId, req.user.id, req.body);
        res.status(200).json({ result });
    }
    catch (err) {
        next(err);
    }
}
