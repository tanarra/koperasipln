require("dotenv").config({ quiet: true });
const { Client } = require("pg");
const { randomBytes, scryptSync } = require("node:crypto");

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const salt = randomBytes(16).toString("hex");
    const password = `${salt}:${scryptSync("12345678", salt, 64).toString("hex")}`;
    const result = await client.query(
      `INSERT INTO users (username, password, nama, role, active)
       VALUES ('admin', $1, 'Administrator', 'admin', true)
       ON CONFLICT (username) DO NOTHING
       RETURNING id`,
      [password],
    );
    if (result.rowCount) {
      console.log("Akun default admin berhasil dibuat.");
    } else {
      console.log("Akun admin sudah ada; data dan password tidak diubah.");
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error("Seed admin gagal:", error.message);
  process.exitCode = 1;
});
