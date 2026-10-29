import { neon } from '@neondatabase/serverless';
import { config } from 'dotenv';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { migrate as migrateNeon } from 'drizzle-orm/neon-http/migrator';
import { drizzle as drizzleNodePg } from 'drizzle-orm/node-postgres';
import { migrate as migrateNodePg } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

import { isNeonUrl } from '../src/server/db/create';

config({ path: ['.env.local', '.env'] });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const migrationsFolder = './drizzle';

  if (isNeonUrl(url)) {
    await migrateNeon(drizzleNeon({ client: neon(url) }), { migrationsFolder });
  } else {
    const pool = new Pool({ connectionString: url, max: 1 });
    await migrateNodePg(drizzleNodePg({ client: pool }), { migrationsFolder });
    await pool.end();
  }
  console.info('Migrations applied.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
