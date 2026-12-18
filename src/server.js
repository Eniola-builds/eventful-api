import { createApp } from './app';
import { env } from './config/env';
import { createRedisClient } from './config/redis';
async function startServer() {
    const app = createApp();
    const redis = createRedisClient();
    try {
        await redis.connect();
        console.log('[Redis] Connected');
    }
    catch (err) {
        console.warn('[Redis] Could not connect at startup (continuing):', err.message);
    }
    const server = app.listen(env.PORT, () => {
        console.log(`[Eventful API] Listening on ${env.APP_BASE_URL} (port ${env.PORT})`);
    });
    const shutdown = async (signal) => {
        console.log(`\nReceived ${signal}, shutting down gracefully...`);
        server.close(async () => {
            if (redis.isOpen) {
                await redis.quit();
            }
            process.exit(0);
        });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
}
startServer();
