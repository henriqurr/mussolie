import { neon } from '@neondatabase/serverless';
import {
  drizzle as drizzleNeon,
  type NeonHttpDatabase,
} from 'drizzle-orm/neon-http';
import { drizzle as drizzleNodePg } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import * as schema from './schema';

export type Database = NeonHttpDatabase<typeof schema>;

export function isNeonUrl(url: string) {
  return new URL(url).hostname.endsWith('.neon.tech');
}

/**
 * Neon's HTTP driver in production; plain node-postgres for any other
 * Postgres (the local PGlite server from `pnpm db:local`, Docker, etc.).
 * Both expose the same Drizzle query API; we type them as the Neon one.
 */
export function createDatabase(url: string | undefined): Database {
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env.local.'
    );
  }
  if (isNeonUrl(url)) {
    return drizzleNeon({ client: neon(url), schema });
  }
  const pool = new Pool({
    connectionString: url,
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
  });
  return drizzleNodePg({ client: pool, schema }) as unknown as Database;
}
