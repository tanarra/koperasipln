require("dotenv").config({ quiet: true });
const { Client } = require("pg");
const { randomBytes, scryptSync } = require("node:crypto");

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const salt = randomBytes(16).toString("hex");
    const password = `${salt}:${scryptSync("12345678", salt, 64).toString("hex")}`;
    await client.query("BEGIN");
    const result = await client.query(
      `INSERT INTO users (username, password, nama, role, active)
       VALUES ('admin', $1, 'Administrator', 'admin', true)
       ON CONFLICT (username) DO UPDATE
       SET password = EXCLUDED.password, role = 'admin', active = true
       RETURNING id`,
      [password],
    );
    await client.query('DELETE FROM user_sessions WHERE "userId" = $1', [result.rows[0].id]);
    await client.query("COMMIT");
    console.log("Akun admin aktif. Password berhasil direset.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Reset admin gagal:", error.message);
  process.exitCode = 1;
});
