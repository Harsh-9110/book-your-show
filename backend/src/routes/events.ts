import { adminOnly } from '../authentication';
import { rateLimit } from 'express-rate-limit';
import { Router } from 'express';
import { EventController } from '../controllers/events';
export function eventRoutes(controller: EventController) {
  const router = Router();
  router.get('/admin/stats', adminOnly, controller.stats);
  router.get('/admin/all', adminOnly, controller.all);
  router.post('/:id/add-seats', controller.addSeats);
  router.get('/', controller.list);
  router.get('/search', controller.list);
  router.get(
    '/smart-search',
    rateLimit({
      windowMs: 60000,
      limit: 10,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: {
        error: { code: 'RATE_LIMIT', message: 'Please wait a minute before another smart search.' },
      },
    }),
    controller.smartSearch,
  );
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);
  router.post('/', controller.create);
  return router;
}
