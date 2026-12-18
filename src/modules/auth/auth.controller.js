import { z } from 'zod';
import { loginUser, registerUser } from './auth.service';
import { AppError } from '../../middleware/errorHandler';
const registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['creator', 'eventee']),
});
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});
export function handleRegister(req, res, next) {
    try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid registration data.');
        }
        const result = registerUser(parsed.data);
        return res.status(201).json(result);
    }
    catch (err) {
        return next(err);
    }
}
export function handleLogin(req, res, next) {
    try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            throw new AppError(400, parsed.error.issues[0]?.message || 'Invalid login credentials.');
        }
        const result = loginUser(parsed.data);
        return res.status(200).json(result);
    }
    catch (err) {
        return next(err);
    }
}
export function handleMe(req, res) {
    return res.status(200).json({ user: req.user });
}
