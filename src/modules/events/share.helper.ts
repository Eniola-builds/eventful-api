import { env } from '../../config/env';

export interface ShareableEventInfo {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  venue: string;
}

export function buildEventSharePayload(event: ShareableEventInfo) {
  const shareUrl = `${env.APP_BASE_URL}/events/${event.id}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const shareText = encodeURIComponent(
    `Check out "${event.title}" at ${event.venue} on ${new Date(event.startsAt).toLocaleString()}!`
  );

  return {
    url: shareUrl,
    text: `Check out "${event.title}" at ${event.venue}`,
    links: {
      direct: shareUrl,
      whatsapp: `https://wa.me/?text=${shareText}%20${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
  };
}