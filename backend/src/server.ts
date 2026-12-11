import 'dotenv/config';
import { createApp } from './app';
import { db } from './repositories/database';
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw new Error('Set JWT_SECRET to at least 32 random characters.');
const server = createApp().listen(Number(process.env.PORT || 3001), '0.0.0.0', () =>
  console.log('BOOK-YOUR-SHOW API is ready.'),
);
for (const signal of ['SIGTERM', 'SIGINT'])
  process.on(signal, () => {
    server.close(() => {
      void db.$disconnect().then(() => process.exit(0));
    });
  });
