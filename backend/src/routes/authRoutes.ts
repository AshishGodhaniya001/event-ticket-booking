import { Router } from 'express';
import { AuthController } from '../controllers/authController';

export const createAuthRouter = (controller: AuthController) => {
  const router = Router();
  router.post('/register', controller.register);
  return router;
};
