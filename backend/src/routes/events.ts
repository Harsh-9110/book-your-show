import {Router} from 'express';
import {EventController} from '../controllers/events';
export function eventRoutes(controller:EventController){const router=Router();router.post('/',controller.create);return router;}
