import { Request, Response, NextFunction } from 'express';
import {
  confirmPaymentByReference,
  getCreatorPayments,
  scanTicketQr,
} from './tickets.service';
import * as ticketsService from './tickets.service';

function readParam(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] ?? '';
  }
  return param ?? '';
}

export async function handlePaystackWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const signature = req.header('x-paystack-signature') ?? '';
    const webhookFn =
      (ticketsService as Record<string, unknown>).handlePaystackWebhook ??
      (ticketsService as Record<string, unknown>).processPaystackWebhook ??
      (ticketsService as Record<string, unknown>).verifyPaystackWebhook;

    if (typeof webhookFn !== 'function') {
      return res.status(501).json({ error: 'Webhook handler not implemented in tickets.service' });
    }

    const result = await (webhookFn as (body: unknown, sig: string) => Promise<unknown>)(
      req.body,
      signature
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleMockCheckout(req: Request, res: Response, next: NextFunction) {
  try {
    const reference = readParam(req.params.reference);
    const ticket = await confirmPaymentByReference(reference);
    res.status(200).json({ ticket });
  } catch (err) {
    next(err);
  }
}

export async function handleBuyTicket(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = readParam(req.params.eventId);
    const buyFn =
      (ticketsService as Record<string, unknown>).buyTicket ??
      (ticketsService as Record<string, unknown>).buyTicketForEvent ??
      (ticketsService as Record<string, unknown>).createTicketOrder;

    if (typeof buyFn !== 'function') {
      return res.status(501).json({ error: 'Buy ticket handler not implemented in tickets.service' });
    }

    const result = await (
      buyFn as (input: {
        eventId: string;
        eventeeId: string;
        eventeeEmail: string;
      }) => Promise<unknown>
    )({
      eventId,
      eventeeId: req.user!.id,
      eventeeEmail: req.user!.email,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleMyTickets(req: Request, res: Response, next: NextFunction) {
  try {
    const listFn =
      (ticketsService as Record<string, unknown>).listTicketsForEventee ??
      (ticketsService as Record<string, unknown>).listMyTickets ??
      (ticketsService as Record<string, unknown>).getEventeeTickets;

    if (typeof listFn !== 'function') {
      return res.status(501).json({ error: 'List tickets handler not implemented in tickets.service' });
    }

    const tickets = await (listFn as (eventeeId: string) => Promise<unknown>)(req.user!.id);
    res.status(200).json({ tickets });
  } catch (err) {
    next(err);
  }
}

export async function handleScanQr(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await scanTicketQr(req.body.qrToken, req.user!.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleCreatorPayments(req: Request, res: Response, next: NextFunction) {
  try {
    const payments = await getCreatorPayments(req.user!.id);
    res.status(200).json({ payments });
  } catch (err) {
    next(err);
  }
}