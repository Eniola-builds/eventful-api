import { getAllTicketsForAnalytics } from '../tickets/tickets.service';

export interface CreatorAnalyticsSummary {
  creatorId: string;
  eventId?: string;
  totalAttendees: number;
  ticketsBought: number;
  ticketsBoughtAndQrScanned: number;
  totalRevenueNaira: number;
}

// Lightweight in-memory cache fallback if Redis isn't running locally
const memoryCache = new Map<string, { value: string; expiresAt: number }>();

async function readCache(key: string): Promise<string | null> {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value;
}

async function writeCache(key: string, value: string, ttlSeconds = 60): Promise<void> {
  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export async function getCreatorAnalytics(
  creatorId: string,
  eventId?: string
): Promise<CreatorAnalyticsSummary> {
  const cacheKey = eventId
    ? `analytics:${creatorId}:event:${eventId}`
    : `analytics:${creatorId}:all`;

  const cached = await readCache(cacheKey);
  if (cached) {
    return JSON.parse(cached) as CreatorAnalyticsSummary;
  }

  const paidTickets = getAllTicketsForAnalytics().filter(
    (t) => t.creatorId === creatorId && t.status === 'paid' && (!eventId || t.eventId === eventId)
  );

  const uniqueAttendees = new Set(paidTickets.map((t) => t.eventeeId));
  const qrScannedCount = paidTickets.filter((t) => t.qrScanned).length;
  const totalRevenueNaira = paidTickets.reduce((sum, t) => sum + t.amountNaira, 0);

  const summary: CreatorAnalyticsSummary = {
    creatorId,
    ...(eventId ? { eventId } : {}),
    totalAttendees: uniqueAttendees.size,
    ticketsBought: paidTickets.length,
    ticketsBoughtAndQrScanned: qrScannedCount,
    totalRevenueNaira,
  };

  await writeCache(cacheKey, JSON.stringify(summary), 60);
  return summary;
}