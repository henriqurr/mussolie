import { mkdirSync } from 'node:fs';

import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

/**
 * Zero-install local Postgres: PGlite (Postgres compiled to WASM) persisted in
 * ./.data/pglite and exposed over the Postgres wire protocol, so the app talks
 * to it exactly like it talks to Neon or any other Postgres.
 */
const port = Number(process.env.LOCAL_DB_PORT ?? 5433);
const dataDir = './.data/pglite';

async function main() {
  mkdirSync(dataDir, { recursive: true });
  const db = await PGlite.create(dataDir);
  const server = new PGLiteSocketServer({
    db,
    port,
    host: '127.0.0.1',
    maxConnections: 100,
  });
  await server.start();
  console.info(
    `Local Postgres (PGlite) ready on postgres://postgres@127.0.0.1:${port}/postgres`
  );

  const shutdown = async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
