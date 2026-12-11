import { Router } from 'express';
import { AuthController } from '../controllers/auth';
export function authRoutes(controller: AuthController) {
  const router = Router();
  router.post('/login', controller.login);
  router.post('/register', controller.register);
  return router;
}
