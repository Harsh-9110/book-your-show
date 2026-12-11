import {Router} from 'express';
import {EventController} from '../controllers/events';
export function eventRoutes(controller:EventController){const router=Router();router.get('/',controller.list);router.put('/:id',controller.update);router.delete('/:id',controller.remove);router.post('/',controller.create);return router;}
