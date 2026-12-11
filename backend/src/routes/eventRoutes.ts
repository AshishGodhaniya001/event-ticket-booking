import { Router } from 'express';
import { EventController } from '../controllers/eventController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate, requireAdmin } from '../middleware/authenticate';
export const createEventRouter=(controller:EventController)=>{
  const router=Router(); router.use(authenticate);
  router.get('/search',asyncHandler(controller.search)); router.get('/',asyncHandler(controller.list));
  router.post('/',requireAdmin,asyncHandler(controller.create));
  router.put('/:id',requireAdmin,asyncHandler(controller.update)); router.delete('/:id',requireAdmin,asyncHandler(controller.delete));
  return router;
};
