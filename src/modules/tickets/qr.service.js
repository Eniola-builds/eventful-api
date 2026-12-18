import crypto from 'crypto';
import QRCode from 'qrcode';
import { env } from '../../config/env';
function signData(data) {
    return crypto.createHmac('sha256', env.QR_SIGNING_SECRET).update(data).digest('hex');
}
export async function generateTicketQr(payload) {
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const token = `${encoded}.${signData(encoded)}`;
    const dataUrl = await QRCode.toDataURL(token);
    return { token, dataUrl };
}
export function verifyTicketQr(token) {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig)
        return null;
    const expected = signData(encoded);
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expected);
    if (sigBuf.length !== expectedBuf.length)
        return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf))
        return null;
    try {
        return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    }
    catch {
        return null;
    }
}
