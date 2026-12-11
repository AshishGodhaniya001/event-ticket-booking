import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser { id: number; email: string; role: 'user' | 'admin' }
declare global { namespace Express { interface Request { user?: AuthUser } } }

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token = req.header('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) { res.status(401).json({ error: 'Authentication token is required' }); return; }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET ?? 'development-secret-change-me') as AuthUser;
    next();
  } catch { res.status(401).json({ error: 'Invalid or expired token' }); }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') { res.status(403).json({ error: 'Admin access is required' }); return; }
  next();
};
