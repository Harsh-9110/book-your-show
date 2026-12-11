import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { GeminiClient } from './repositories/gemini';
import { AiClient, SmartSearchService } from './services/smart-search';
import { PrismaBookings } from './repositories/bookings';
import { BookingService } from './services/bookings';
import { BookingController } from './controllers/bookings';
import { bookingRoutes } from './routes/bookings';
import { Clock, systemClock } from './clock';
import { SearchService } from './services/search';
import { PrismaEvents } from './repositories/events';
import { EventService } from './services/events';
import { EventController } from './controllers/events';
import { eventRoutes } from './routes/events';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { authenticate, adminOnly } from './authentication';
import { errors } from './errors';
import express from 'express';
import { PrismaUsers } from './repositories/users';
import { AuthService } from './services/auth';
import { AuthController } from './controllers/auth';
import { authRoutes } from './routes/auth';
export function createApp(options: { clock?: Clock; ai?: AiClient } = {}) {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: (process.env.CORS_ORIGINS || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    }),
  );
  app.use(express.json({ limit: '16kb' }));
  app.use(
    '/api/auth',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 30,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: {
        error: {
          code: 'RATE_LIMIT',
          message: 'Too many attempts. Please try again in 15 minutes.',
        },
      },
    }),
  );
  app.use(
    '/api/auth',
    authRoutes(new AuthController(new AuthService(new PrismaUsers(), process.env.JWT_SECRET!))),
  );
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(
      YAML.parse(readFileSync(path.resolve(__dirname, '../../docs/openapi.yaml'), 'utf8')),
    ),
  );
  app.use(['/api/events', '/api/bookings'], authenticate);
  app.post(['/api/events', '/api/events/:id/add-seats'], adminOnly);
  app.put('/api/events/:id', adminOnly);
  app.delete('/api/events/:id', adminOnly);
  app.use(
    '/api/events',
    eventRoutes(
      new EventController(
        new EventService(new PrismaEvents()),
        new SearchService(new PrismaEvents(), options.clock ?? systemClock),
        new SmartSearchService(
          options.ai ?? new GeminiClient(),
          new SearchService(new PrismaEvents(), options.clock ?? systemClock),
          options.clock ?? systemClock,
        ),
      ),
    ),
  );
  app.use(
    '/api',
    bookingRoutes(
      new BookingController(
        new BookingService(new PrismaBookings(), new PrismaEvents(), options.clock ?? systemClock),
      ),
    ),
  );
  app.use((_req, res) => {
    res
      .status(404)
      .json({
        error: {
          code: 'NOT_FOUND',
          message: 'This page or endpoint does not exist. Please check the address.',
        },
      });
  });
  app.use(errors);
  return app;
}
