import { seedDemo } from '../src/services/seed';
import { db } from '../src/repositories/database';
import bcrypt from 'bcryptjs';
it('seeds two users and twenty future events idempotently relative to a clock', async () => {
  const now = new Date('2040-01-01');
  const credentials = {
    adminEmail: 'admin@test.local',
    adminPassword: 'Admin123!',
    demoEmail: 'student@test.local',
    demoPassword: 'Student123!',
  };
  await seedDemo(db, { now: () => now }, credentials);
  await seedDemo(db, { now: () => now }, credentials);
  expect(await db.event.count()).toBe(20);
  expect(await db.user.count()).toBe(2);
  expect(await db.event.count({ where: { date: { gt: now } } })).toBe(20);
  const admin = await db.user.findUniqueOrThrow({ where: { email: credentials.adminEmail } });
  expect(admin.role).toBe('ADMIN');
  expect(await bcrypt.compare(credentials.adminPassword, admin.passwordHash)).toBe(true);
});
it('refreshes stale demo dates only for events without booking history', async () => {
  const credentials = {
    adminEmail: 'admin@test.local',
    adminPassword: 'Admin123!',
    demoEmail: 'student@test.local',
    demoPassword: 'Student123!',
  };
  await seedDemo(db, { now: () => new Date('2030-01-01') }, credentials);
  const event = await db.event.findUniqueOrThrow({ where: { code: 'MELA-001' } });
  const user = await db.user.findUniqueOrThrow({ where: { email: credentials.demoEmail } });
  await db.booking.create({
    data: {
      eventId: event.id,
      userId: user.id,
      tickets: 1,
      unitPricePaise: 49900,
      totalPaise: 49900n,
      createdAt: new Date('2030-01-01'),
    },
  });
  const later = new Date('2040-01-01');
  await seedDemo(db, { now: () => later }, credentials);
  expect(await db.event.count({ where: { date: { gt: later } } })).toBe(19);
  expect((await db.event.findUniqueOrThrow({ where: { id: event.id } })).date).toEqual(event.date);
});
