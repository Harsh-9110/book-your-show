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
