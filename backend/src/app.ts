import {errors} from './errors';
import express from 'express';
import {PrismaUsers} from './repositories/users';
import {AuthService} from './services/auth';
import {AuthController} from './controllers/auth';
import {authRoutes} from './routes/auth';
export function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth',authRoutes(new AuthController(new AuthService(new PrismaUsers(),process.env.JWT_SECRET!))));
  app.use(errors);
  return app;
}
