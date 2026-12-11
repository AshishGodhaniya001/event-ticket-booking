import express from 'express';
import { Database } from 'better-sqlite3';
import { createDatabase } from './database';
import { createAuthRouter } from './routes/authRoutes';
import { AuthController } from './controllers/authController';
import { AuthService } from './services/authService';
import { SqliteUserRepository } from './repositories/userRepository';
import { errorHandler } from './middleware/errorHandler';

export const createApp = (database?: Database) => {
  const db = database ?? createDatabase(process.env.DATABASE_PATH ?? './data/events.db');
  const app = express();
  app.use(express.json());
  const authService = new AuthService(new SqliteUserRepository(db));
  app.use('/api/auth', createAuthRouter(new AuthController(authService)));
  app.use(errorHandler);
  return app;
};

export const app = createApp();
