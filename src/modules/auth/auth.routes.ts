import { Router } from 'express';
import { handleLogin, handleMe, handleRegister } from './auth.controller';
import { requireAuth } from '../../middleware/auth';
import { authLimiter } from '../../middleware/rateLimit';

export const authRouter = Router();

authRouter.post('/register', authLimiter, handleRegister);
authRouter.post('/login', authLimiter, handleLogin);
authRouter.get('/me', requireAuth, handleMe);