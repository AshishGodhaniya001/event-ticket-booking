import { ErrorRequestHandler } from 'express';
import { AppError } from '../errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    res.status(409).json({ error: 'Email is already registered' });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
};
