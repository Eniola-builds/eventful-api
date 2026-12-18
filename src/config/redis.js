import { createClient } from 'redis';
import { env } from './env';
export function createRedisClient() {
    let warnedOnce = false;
    const client = createClient({
        url: env.REDIS_URL,
        socket: {
            reconnectStrategy(retries) {
                if (retries >= 2) {
                    return false; // Stop retrying if Redis isn't running locally
                }
                return 200;
            },
        },
    });
    client.on('error', (err) => {
        if (!warnedOnce) {
            warnedOnce = true;
            console.warn('[Redis] Unavailable locally (continuing without Redis):', err.message || 'connection refused');
        }
    });
    return client;
}
