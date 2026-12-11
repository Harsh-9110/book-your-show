import dotenv from 'dotenv';
dotenv.config({ path: '.env.test', quiet: true });
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5433/book_your_show_test';
process.env.DIRECT_URL = process.env.DATABASE_URL;
process.env.JWT_SECRET = 'test-only-secret-at-least-thirty-two-characters';
