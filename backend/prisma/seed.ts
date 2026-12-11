import 'dotenv/config';
import { db } from '../src/repositories/database';
import { seedDemo } from '../src/services/seed';
import { systemClock } from '../src/clock';
import { z } from 'zod';
const c = z
  .object({
    ADMIN_EMAIL: z.email(),
    ADMIN_PASSWORD: z.string().min(8).max(72),
    DEMO_EMAIL: z.email(),
    DEMO_PASSWORD: z.string().min(8).max(72),
  })
  .parse(process.env);
seedDemo(db, systemClock, {
  adminEmail: c.ADMIN_EMAIL,
  adminPassword: c.ADMIN_PASSWORD,
  demoEmail: c.DEMO_EMAIL,
  demoPassword: c.DEMO_PASSWORD,
})
  .then(() => console.log('Demo users and events are ready.'))
  .finally(() => db.$disconnect());
