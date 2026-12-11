import helmet from 'helmet';
import cors from 'cors';
import {rateLimit} from 'express-rate-limit';
import {authenticate,adminOnly} from './authentication';
import {errors} from './errors';
import express from 'express';
import {PrismaUsers} from './repositories/users';
import {AuthService} from './services/auth';
import {AuthController} from './controllers/auth';
import {authRoutes} from './routes/auth';
export function createApp() {
  const app = express();
  app.set('trust proxy',1);
  app.use(helmet());
  app.use(cors({origin:(process.env.CORS_ORIGINS || '').split(',').map(s=>s.trim()).filter(Boolean)}));
  app.use(express.json({limit:'16kb'}));
  app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-8',legacyHeaders:false,message:{error:{code:'RATE_LIMIT',message:'Too many attempts. Please try again in 15 minutes.'}}}));
  app.use('/api/auth',authRoutes(new AuthController(new AuthService(new PrismaUsers(),process.env.JWT_SECRET!))));
  app.use(['/api/events','/api/bookings'],authenticate);
  app.post(['/api/events','/api/events/:id/add-seats'],adminOnly);
  app.put('/api/events/:id',adminOnly);
  app.delete('/api/events/:id',adminOnly);
  app.use(errors);
  return app;
}
