import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';
// In-memory store for now — swap with your DB queries later
const usersByEmail = new Map();
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
    const [salt, key] = stored.split(':');
    if (!salt || !key)
        return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(key, 'hex');
    return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}
function signToken(user) {
    return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}
export function registerUser(input) {
    const email = input.email.trim().toLowerCase();
    if (usersByEmail.has(email)) {
        throw new AppError(409, 'An account with this email already exists.');
    }
    const user = {
        id: crypto.randomUUID(),
        name: input.name.trim(),
        email,
        role: input.role,
        passwordHash: hashPassword(input.password),
        createdAt: new Date(),
    };
    usersByEmail.set(email, user);
    return {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        token: signToken(user),
    };
}
export function loginUser(input) {
    const email = input.email.trim().toLowerCase();
    const user = usersByEmail.get(email);
    if (!user || !verifyPassword(input.password, user.passwordHash)) {
        throw new AppError(401, 'Invalid email or password.');
    }
    return {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        token: signToken(user),
    };
}
export function getUserByEmail(email) {
    return usersByEmail.get(email.trim().toLowerCase());
}
