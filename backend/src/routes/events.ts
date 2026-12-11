import {Router} from 'express';
import {EventController} from '../controllers/events';
export function eventRoutes(controller:EventController){const router=Router();router.post('/:id/add-seats',controller.addSeats);router.get('/',controller.list);router.get('/search',controller.list);router.get('/smart-search',controller.smartSearch);router.put('/:id',controller.update);router.delete('/:id',controller.remove);router.post('/',controller.create);return router;}
