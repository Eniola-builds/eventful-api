import { getAllTicketsForAnalytics } from '../tickets/tickets.service';
// Lightweight in-memory cache fallback if Redis isn't running locally
const memoryCache = new Map();
async function readCache(key) {
    const entry = memoryCache.get(key);
    if (!entry)
        return null;
    if (Date.now() > entry.expiresAt) {
        memoryCache.delete(key);
        return null;
    }
    return entry.value;
}
async function writeCache(key, value, ttlSeconds = 60) {
    memoryCache.set(key, {
        value,
        expiresAt: Date.now() + ttlSeconds * 1000,
    });
}
export async function getCreatorAnalytics(creatorId, eventId) {
    const cacheKey = eventId
        ? `analytics:${creatorId}:event:${eventId}`
        : `analytics:${creatorId}:all`;
    const cached = await readCache(cacheKey);
    if (cached) {
        return JSON.parse(cached);
    }
    const paidTickets = getAllTicketsForAnalytics().filter((t) => t.creatorId === creatorId && t.status === 'paid' && (!eventId || t.eventId === eventId));
    const uniqueAttendees = new Set(paidTickets.map((t) => t.eventeeId));
    const qrScannedCount = paidTickets.filter((t) => t.qrScanned).length;
    const totalRevenueNaira = paidTickets.reduce((sum, t) => sum + t.amountNaira, 0);
    const summary = {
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
