import {Router} from 'express';
import {BookingController} from '../controllers/bookingController';
import {asyncHandler} from '../middleware/asyncHandler';
import {authenticate,requireAdmin} from '../middleware/authenticate';
export const createBookingRouter=(controller:BookingController)=>{
  const router=Router();router.use(authenticate);
  router.get('/bookings/me',asyncHandler(controller.mine));router.post('/bookings/:id/cancel',asyncHandler(controller.cancel));
  router.post('/events/:id/book',asyncHandler(controller.book));router.post('/events/:id/add-seats',requireAdmin,asyncHandler(controller.addSeats));
  return router;
};
