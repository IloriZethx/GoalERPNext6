// Database configuration using PostgreSQL (Neon or standard PostgreSQL)
import * as schema from "@shared/schema";
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';
import { drizzle } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePGlite } from 'drizzle-orm/pglite';
import { Pool as NeonPool, neonConfig } from '@neondatabase/serverless';
import { Pool } from 'pg';
import { PGlite } from '@electric-sql/pglite';
import ws from "ws";

// Check if we have a DATABASE_URL configured
const databaseUrl = process.env.DATABASE_URL;
const useNeon = databaseUrl?.includes('neon.tech');
const usePostgres = databaseUrl && !useNeon;

let db: any;
let pool: NeonPool | Pool | PGlite | undefined;

if (useNeon && databaseUrl) {
  // Use Neon PostgreSQL for production
  neonConfig.webSocketConstructor = ws;
  pool = new NeonPool({ connectionString: databaseUrl });
  db = drizzleNeon(pool, { schema });
  console.log('📊 Using Neon PostgreSQL database');
} else if (usePostgres && databaseUrl) {
  // Use standard PostgreSQL (Replit Helium or other)
  pool = new Pool({ connectionString: databaseUrl });
  db = drizzle(pool, { schema });
  console.log('📊 Using standard PostgreSQL database');
} else {
  // Use PGlite for local development
  pool = new PGlite('./pglite-data');
  db = drizzlePGlite(pool, { schema });
  console.log('📊 Using PGlite (local embedded database)');
}

export { db, pool };
