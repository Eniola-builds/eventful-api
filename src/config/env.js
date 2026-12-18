import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    APP_BASE_URL: z.string().url().default('http://localhost:4000'),
    JWT_SECRET: z.string().min(1).default('dev-jwt-secret-change-me'),
    JWT_EXPIRES_IN: z.string().min(1).default('7d'),
    DATABASE_URL: z.string().optional(),
    REDIS_URL: z.string().default('redis://localhost:6379'),
    PAYSTACK_SECRET_KEY: z.string().default('sk_test_placeholder'),
    QR_SIGNING_SECRET: z.string().min(1).default('dev-qr-secret-change-me'),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('[Env Validation Error]', parsed.error.flatten().fieldErrors);
    process.exit(1);
}
export const env = parsed.data;
