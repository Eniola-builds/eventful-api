import crypto from 'crypto';
import { env } from '../../config/env';

export interface InitializePaystackInput {
  email: string;
  amountNaira: number;
  reference: string;
  callbackUrl?: string;
  metadata?: Record<string, unknown>;
}

export async function initializePaystackTransaction(input: InitializePaystackInput) {
  const amountKobo = Math.round(input.amountNaira * 100);

  // If using a placeholder key during local offline testing, return a mock checkout URL
  if (!env.PAYSTACK_SECRET_KEY || env.PAYSTACK_SECRET_KEY.startsWith('sk_test_placeholder')) {
    return {
      authorization_url: `${env.APP_BASE_URL}/api/tickets/mock-checkout/${input.reference}`,
      access_code: `mock_code_${input.reference}`,
      reference: input.reference,
      amountKobo,
    };
  }

  const response = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: input.email,
      amount: amountKobo,
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
    }),
  });

  const data = (await response.json()) as {
    status: boolean;
    message: string;
    data?: { authorization_url: string; access_code: string; reference: string };
  };

  if (!response.ok || !data.status || !data.data) {
    throw new Error(data.message || 'Failed to initialize Paystack transaction');
  }

  return { ...data.data, amountKobo };
}

export function verifyPaystackWebhookSignature(rawBody: Buffer, signature?: string): boolean {
  if (!signature || !env.PAYSTACK_SECRET_KEY) return false;
  const computed = crypto
    .createHmac('sha512', env.PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest('hex');

  const a = Buffer.from(computed);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}