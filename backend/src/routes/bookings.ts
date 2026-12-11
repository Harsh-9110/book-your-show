import { Router } from 'express';
import { BookingController } from '../controllers/bookings';
export function bookingRoutes(controller: BookingController) {
  const router = Router();
  router.post('/bookings/:id/cancel', controller.cancel);
  router.get('/bookings/me', controller.list);
  router.post('/events/:id/book', controller.book);
  return router;
}
