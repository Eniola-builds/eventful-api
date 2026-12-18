import crypto from 'crypto';
import { AppError } from '../../middleware/errorHandler';
import { getEventById } from '../events/events.service';
import { initializePaystackTransaction } from './paystack.service';
import { generateTicketQr, verifyTicketQr } from './qr.service';

export type TicketStatus = 'pending' | 'paid';

export interface TicketRecord {
  id: string;
  eventId: string;
  creatorId: string;
  eventeeId: string;
  eventeeEmail: string;
  amountNaira: number;
  reference: string;
  status: TicketStatus;
  qrToken?: string;
  qrCodeDataUrl?: string;
  qrScanned: boolean;
  qrScannedAt?: string;
  createdAt: string;
  paidAt?: string;
}

const ticketsById = new Map<string, TicketRecord>();
const ticketIdByRef = new Map<string, string>();

export async function startTicketPurchase(input: {
  eventId: string;
  eventeeId: string;
  eventeeEmail: string;
}) {
  const event = getEventById(input.eventId);
  const id = crypto.randomUUID();
  const reference = `evtf_${Date.now()}_${id.slice(0, 8)}`;

  const ticket: TicketRecord = {
    id,
    eventId: event.id,
    creatorId: event.creatorId,
    eventeeId: input.eventeeId,
    eventeeEmail: input.eventeeEmail,
    amountNaira: event.priceNaira,
    reference,
    status: event.priceNaira === 0 ? 'paid' : 'pending',
    qrScanned: false,
    createdAt: new Date().toISOString(),
  };

  if (ticket.status === 'paid') {
    const qr = await generateTicketQr({
      ticketId: ticket.id,
      eventId: ticket.eventId,
      eventeeId: ticket.eventeeId,
      issuedAt: Date.now(),
    });
    ticket.qrToken = qr.token;
    ticket.qrCodeDataUrl = qr.dataUrl;
    ticket.paidAt = new Date().toISOString();
  }

  ticketsById.set(ticket.id, ticket);
  ticketIdByRef.set(ticket.reference, ticket.id);

  if (ticket.status === 'paid') {
    return { ticket, checkoutUrl: null };
  }

  const payment = await initializePaystackTransaction({
    email: input.eventeeEmail,
    amountNaira: event.priceNaira,
    reference,
    metadata: { ticketId: ticket.id, eventId: event.id, eventeeId: input.eventeeId },
  });

  return {
    ticket,
    checkoutUrl: payment.authorization_url,
    reference: payment.reference,
  };
}

export async function buyTicket(input: {
  eventId: string;
  eventeeId: string;
  eventeeEmail: string;
}) {
  return startTicketPurchase(input);
}

export async function confirmPaymentByReference(reference: string) {
  const ticketId = ticketIdByRef.get(reference);
  if (!ticketId) return null;

  const ticket = ticketsById.get(ticketId);
  if (!ticket) return null;

  // Idempotent: don't regenerate QR or double-mark if already paid
  if (ticket.status !== 'paid') {
    ticket.status = 'paid';
    ticket.paidAt = new Date().toISOString();
    const qr = await generateTicketQr({
      ticketId: ticket.id,
      eventId: ticket.eventId,
      eventeeId: ticket.eventeeId,
      issuedAt: Date.now(),
    });
    ticket.qrToken = qr.token;
    ticket.qrCodeDataUrl = qr.dataUrl;
  }

  return ticket;
}

export async function handlePaystackWebhook(rawBody: unknown, signature: string) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const serialized =
    typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody ?? {});

  if (secret) {
    const expected = crypto
      .createHmac('sha512', secret)
      .update(serialized)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      throw new AppError(401, 'Invalid Paystack webhook signature.');
    }
  }

  const payload = (typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody) as {
    event?: string;
    data?: { reference?: string };
  };

  if (payload?.event === 'charge.success' && payload.data?.reference) {
    const ticket = await confirmPaymentByReference(payload.data.reference);
    return { received: true, ticket };
  }

  return { received: true };
}

export function scanTicketQr(qrToken: string, scannerUserId: string) {
  const payload = verifyTicketQr(qrToken);
  if (!payload) {
    throw new AppError(400, 'Invalid or tampered QR code.');
  }

  const ticket = ticketsById.get(payload.ticketId);
  if (!ticket) {
    throw new AppError(404, 'Ticket not found.');
  }

  if (ticket.creatorId !== scannerUserId) {
    throw new AppError(403, 'Only the event creator can scan tickets for this event.');
  }

  if (ticket.status !== 'paid') {
    throw new AppError(400, 'Ticket payment has not been completed.');
  }

  if (ticket.qrScanned) {
    return {
      valid: false,
      alreadyScanned: true,
      scannedAt: ticket.qrScannedAt,
      ticket,
    };
  }

  ticket.qrScanned = true;
  ticket.qrScannedAt = new Date().toISOString();

  return {
    valid: true,
    alreadyScanned: false,
    scannedAt: ticket.qrScannedAt,
    ticket,
  };
}

export function getEventeeTickets(eventeeId: string) {
  return Array.from(ticketsById.values()).filter((t) => t.eventeeId === eventeeId);
}

export function listTicketsForEventee(eventeeId: string) {
  return getEventeeTickets(eventeeId);
}

export function getCreatorPayments(creatorId: string, eventId?: string) {
  return Array.from(ticketsById.values())
    .filter((t) => t.creatorId === creatorId && (!eventId || t.eventId === eventId))
    .map((t) => ({
      ticketId: t.id,
      eventId: t.eventId,
      eventeeEmail: t.eventeeEmail,
      amountNaira: t.amountNaira,
      reference: t.reference,
      status: t.status,
      qrScanned: t.qrScanned,
      paidAt: t.paidAt,
    }));
}

export function getAllTicketsForAnalytics() {
  return Array.from(ticketsById.values());
}