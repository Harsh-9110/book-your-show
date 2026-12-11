import EmbeddedPostgres from 'embedded-postgres';
import {existsSync} from 'node:fs';
const pg = new EmbeddedPostgres({databaseDir:'.pgdata',user:'postgres',password:'postgres',port:5433,persistent:true,onLog:()=>{}});
if (!existsSync('.pgdata/PG_VERSION')) await pg.initialise();
await pg.start();
const client = pg.getPgClient();
await client.connect();
for (const name of ['book_your_show_test','book_your_show']) {
  const found=await client.query('SELECT 1 FROM pg_database WHERE datname=$1',[name]);
  if (!found.rowCount) await client.query(`CREATE DATABASE ${name}`);
}
await client.end();
console.log('Real PostgreSQL ready on localhost:5433 (development and test databases). Ctrl+C to stop.');
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,async()=>{await pg.stop();process.exit(0);});
