import { db } from '../src/repositories/database';
const database = new URL(process.env.DATABASE_URL!).pathname;
if (!database.endsWith('_test'))
  throw new Error('Refusing destructive tests: database name must end in _test.');
beforeEach(async () => {
  await db.$executeRawUnsafe('TRUNCATE TABLE "User", "Event" CASCADE');
});
afterAll(() => db.$disconnect());
