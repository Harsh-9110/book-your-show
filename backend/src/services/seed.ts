import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { Clock } from '../clock';
import { categories } from './events';
interface SeedCredentials {
  adminEmail: string;
  adminPassword: string;
  demoEmail: string;
  demoPassword: string;
}
export async function seedDemo(
  db: Pick<PrismaClient, 'user' | 'event'>,
  clock: Clock,
  c: SeedCredentials,
) {
  for (const [email, password, role, name] of [
    [c.adminEmail, c.adminPassword, 'ADMIN', 'Campus team'],
    [c.demoEmail, c.demoPassword, 'USER', 'Harsh'],
  ]) {
    await db.user.upsert({
      where: { email },
      update: {},
      create: { email, passwordHash: await bcrypt.hash(password, 10), role, name },
    });
  }
  const names = [
    'Saffron Sessions',
    'Build Something Beautiful',
    'Under the Floodlights',
    'The Last Monologue',
    'Rang: The Campus Fest',
    'Indie After Hours',
    'Beyond the Algorithm',
    'The Sunday Derby',
    'Letters to Tomorrow',
    'A Thousand Lanterns',
    'Unplugged on the Lawn',
    'Designing the Future',
    'Courtside Stories',
    'An Evening of Improv',
    'The Great Food Mela',
    'Midnight Frequencies',
    'The Startup Diaries',
    'Run for a Reason',
    'Between the Curtains',
    'Spring in Full Colour',
  ];
  const venues = [
    'Open-air amphitheatre',
    'Innovation hall',
    'University stadium',
    'Little theatre',
    'Central lawns',
  ];
  for (let i = 0; i < 20; i++) {
    const date = new Date(clock.now().getTime() + (i + 1) * 86400000);
    date.setUTCHours(12, 30, 0, 0);
    const code = `MELA-${String(i + 1).padStart(3, '0')}`;
    const seats = [5, 80, 120, 0, 240][i % 5];
    await db.event.upsert({
      where: { code },
      update: {},
      create: {
        code: `MELA-${String(i + 1).padStart(3, '0')}`,
        name: names[i],
        venue: venues[i % 5],
        category: categories[i % 5],
        date,
        pricePaise: [49900, 19900, 29900, 34900, 0][i % 5],
        seatsAvailable: seats,
        capacity: Math.max(seats, 40),
      },
    });
    // Refresh unbooked demos only; never rewrite a real attendee's event date.
    await db.event.updateMany({
      where: { code, date: { lte: clock.now() }, bookings: { none: {} } },
      data: { date },
    });
  }
}
