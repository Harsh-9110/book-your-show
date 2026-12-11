import EmbeddedPostgres from 'embedded-postgres';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
const pg = new EmbeddedPostgres({
  databaseDir: '.pgdata',
  user: 'postgres',
  password: 'postgres',
  port: 5433,
  persistent: true,
  postgresFlags: ['-c', 'unix_socket_directories='],
  initdbFlags: ['--encoding=UTF8'],
  onLog: () => {},
});
if (!existsSync('.pgdata/PG_VERSION')) await pg.initialise();
await pg.start();
const client = pg.getPgClient();
await client.connect();
for (const name of ['book_your_show_test', 'book_your_show']) {
  const found = await client.query('SELECT 1 FROM pg_database WHERE datname=$1', [name]);
  if (!found.rowCount) await client.query(`CREATE DATABASE ${name}`);
}
await client.end();
console.log(
  'Real PostgreSQL ready on localhost:5433 (development and test databases). Ctrl+C to stop.',
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, async () => {
    await pg.stop();
    process.exit(0);
  });

if (process.argv.length > 2) {
  const child = spawn(process.argv[2], process.argv.slice(3), { stdio: 'inherit' });
  const code = await new Promise((resolve) => child.on('exit', resolve));
  await pg.stop();
  process.exit(code ?? 1);
}
