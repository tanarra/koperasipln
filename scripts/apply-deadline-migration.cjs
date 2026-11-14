// Fallback for Windows environments that cannot spawn Prisma's schema engine.
require("dotenv").config({ quiet: true });
const { Client } = require("pg");
const { readFileSync, readdirSync } = require("node:fs");
const { createHash, randomUUID } = require("node:crypto");
const name = "20261114020000_add_deadline_settings";
const sql = readFileSync(`prisma/migrations/${name}/migration.sql`, "utf8");
async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query("BEGIN");
    await client.query('LOCK TABLE "_prisma_migrations" IN EXCLUSIVE MODE');
    const { rows } = await client.query('SELECT migration_name, finished_at, rolled_back_at FROM "_prisma_migrations"');
    if (rows.some(r => !r.finished_at && !r.rolled_back_at)) throw new Error("Selesaikan migrasi yang gagal terlebih dahulu.");
    const applied = new Set(rows.filter(r => r.finished_at).map(r => r.migration_name));
    const pending = readdirSync("prisma/migrations", { withFileTypes: true }).filter(d => d.isDirectory() && !applied.has(d.name)).map(d => d.name);
    if (pending.some(n => n !== name)) throw new Error("Ada migrasi lain yang belum diterapkan. Jalankan prisma migrate deploy.");
    if (!applied.has(name)) {
      await client.query(sql);
      await client.query('INSERT INTO "_prisma_migrations" (id, checksum, migration_name, started_at, finished_at, applied_steps_count) VALUES ($1, $2, $3, NOW(), NOW(), 1)', [randomUUID(), createHash("sha256").update(sql).digest("hex"), name]);
    }
    await client.query("COMMIT");
    console.log("Migrasi deadline siap.");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { await client.end(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
