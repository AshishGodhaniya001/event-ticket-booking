import express from 'express';
import { Database } from 'better-sqlite3';
import { createDatabase } from './database';
import { createAuthRouter } from './routes/authRoutes';
import { AuthController } from './controllers/authController';
import { AuthService } from './services/authService';
import { SqliteUserRepository } from './repositories/userRepository';
import { errorHandler } from './middleware/errorHandler';
import { EventRepository } from './repositories/eventRepository';
import { EventService } from './services/eventService';
import { EventController } from './controllers/eventController';
import { createEventRouter } from './routes/eventRoutes';
import { BookingRepository } from './repositories/bookingRepository';
import { BookingService } from './services/bookingService';
import { BookingController } from './controllers/bookingController';
import { createBookingRouter } from './routes/bookingRoutes';

export const createApp = (database?: Database) => {
  const db = database ?? createDatabase(process.env.DATABASE_PATH ?? './data/events.db');
  const app = express();
  app.use(express.json());
  const authService = new AuthService(new SqliteUserRepository(db));
  app.use('/api/auth', createAuthRouter(new AuthController(authService)));
  app.use('/api/events', createEventRouter(new EventController(new EventService(new EventRepository(db)))));
  app.use('/api', createBookingRouter(new BookingController(new BookingService(db, new BookingRepository(db)))));
  app.use(errorHandler);
  return app;
};

export const app = createApp();
