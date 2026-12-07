import { readFile } from "node:fs/promises";
import path from "node:path";

import { Client } from "pg";

try {
  process.loadEnvFile(path.resolve(process.cwd(), ".env.local"));
} catch {
  // .env.local e opțional; pe Vercel variabilele vin din dashboard.
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error(
    "DATABASE_URL lipsește. Adaugă connection string-ul Postgres în .env.local.",
  );
  process.exit(1);
}

const isLocal = /localhost|127\.0\.0\.1/.test(connectionString);
const client = new Client({
  connectionString,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
});

console.log("Mă conectez la baza de date...");
await client.connect();

const schemaPath = path.join(process.cwd(), "supabase", "schema.sql");
const sql = await readFile(schemaPath, "utf8");

console.log("Rulez schema + seed (60 misiuni)...");
await client.query(sql);

const { rows } = await client.query(
  "select count(*)::int as missions from public.missions",
);
console.log(`Gata. ${rows[0]?.missions ?? 0} misiuni în baza de date.`);

await client.end();
