import { ErrorRequestHandler } from 'express';
import { AppError } from '../errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    const message = String(error.message ?? '').includes('event_code') ? 'Event code already exists' : 'Email is already registered';
    res.status(409).json({ error: message });
    return;
  }
  if (error?.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    res.status(409).json({ error: 'Event has bookings and cannot be deleted' });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
};
