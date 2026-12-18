import jwt from 'jsonwebtoken';
import { env } from '../config/env';
export function requireAuth(req, res, next) {
    const header = req.header('authorization');
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }
    const token = header.slice('Bearer '.length).trim();
    try {
        const payload = jwt.verify(token, env.JWT_SECRET);
        req.user = payload;
        return next();
    }
    catch {
        return res.status(401).json({ error: 'Invalid or expired token.' });
    }
}
