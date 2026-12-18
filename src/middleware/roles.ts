import { Request, Response, NextFunction } from 'express';
import { UserRole } from './auth';

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission for this action.' });
    }

    return next();
  };
}

export const requireCreator = requireRole('creator');
export const requireEventee = requireRole('eventee');