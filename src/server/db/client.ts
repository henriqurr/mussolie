import 'server-only';
import { createDatabase, type Database } from './create';

const globalForDb = globalThis as unknown as { __mussoiDb?: Database };

/**
 * Single shared Drizzle instance. Kept on `globalThis` so dev hot reloads
 * don't open a second PGlite handle on the same data directory.
 */
export const db: Database =
  globalForDb.__mussoiDb ?? createDatabase(process.env.DATABASE_URL);

if (process.env.NODE_ENV !== 'production') globalForDb.__mussoiDb = db;
