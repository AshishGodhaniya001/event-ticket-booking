import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { asyncHandler } from '../middleware/asyncHandler';

export const createAuthRouter = (controller: AuthController) => {
  const router = Router();
  router.post('/register', asyncHandler(controller.register));
  return router;
};
