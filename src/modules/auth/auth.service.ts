import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';
import { UserRole } from '../../middleware/auth';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: Date;
}

// In-memory store for now — swap with your DB queries later
const usersByEmail = new Map<string, UserRecord>();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(user: UserRecord): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}) {
  const email = input.email.trim().toLowerCase();

  if (usersByEmail.has(email)) {
    throw new AppError(409, 'An account with this email already exists.');
  }

  const user: UserRecord = {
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

export function loginUser(input: { email: string; password: string }) {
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

export function getUserByEmail(email: string): UserRecord | undefined {
  return usersByEmail.get(email.trim().toLowerCase());
}