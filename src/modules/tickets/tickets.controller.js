import { confirmPaymentByReference, getCreatorPayments, scanTicketQr, } from './tickets.service';
import * as ticketsService from './tickets.service';
function readParam(param) {
    if (Array.isArray(param)) {
        return param[0] ?? '';
    }
    return param ?? '';
}
export async function handlePaystackWebhook(req, res, next) {
    try {
        const signature = req.header('x-paystack-signature') ?? '';
        const webhookFn = ticketsService.handlePaystackWebhook ??
            ticketsService.processPaystackWebhook ??
            ticketsService.verifyPaystackWebhook;
        if (typeof webhookFn !== 'function') {
            return res.status(501).json({ error: 'Webhook handler not implemented in tickets.service' });
        }
        const result = await webhookFn(req.body, signature);
        res.status(200).json(result);
    }
    catch (err) {
        next(err);
    }
}
export async function handleMockCheckout(req, res, next) {
    try {
        const reference = readParam(req.params.reference);
        const ticket = await confirmPaymentByReference(reference);
        res.status(200).json({ ticket });
    }
    catch (err) {
        next(err);
    }
}
export async function handleBuyTicket(req, res, next) {
    try {
        const eventId = readParam(req.params.eventId);
        const buyFn = ticketsService.buyTicket ??
            ticketsService.buyTicketForEvent ??
            ticketsService.createTicketOrder;
        if (typeof buyFn !== 'function') {
            return res.status(501).json({ error: 'Buy ticket handler not implemented in tickets.service' });
        }
        const result = await buyFn({
            eventId,
            eventeeId: req.user.id,
            eventeeEmail: req.user.email,
        });
        res.status(201).json(result);
    }
    catch (err) {
        next(err);
    }
}
export async function handleMyTickets(req, res, next) {
    try {
        const listFn = ticketsService.listTicketsForEventee ??
            ticketsService.listMyTickets ??
            ticketsService.getEventeeTickets;
        if (typeof listFn !== 'function') {
            return res.status(501).json({ error: 'List tickets handler not implemented in tickets.service' });
        }
        const tickets = await listFn(req.user.id);
        res.status(200).json({ tickets });
    }
    catch (err) {
        next(err);
    }
}
export async function handleScanQr(req, res, next) {
    try {
        const result = await scanTicketQr(req.body.qrToken, req.user.id);
        res.status(200).json(result);
    }
    catch (err) {
        next(err);
    }
}
export async function handleCreatorPayments(req, res, next) {
    try {
        const payments = await getCreatorPayments(req.user.id);
        res.status(200).json({ payments });
    }
    catch (err) {
        next(err);
    }
}
