import "dotenv/config";
import Database from "better-sqlite3";
import { verify } from "@node-rs/argon2";

const databaseUrl = process.env.DATABASE_URL ?? "./data/store.db";
const db = new Database(databaseUrl);

// Lowercase all stored emails so they match the lowercased login input.
const before = db.prepare("SELECT id, email FROM users").all() as {
  id: string;
  email: string;
}[];
let fixed = 0;
const tx = db.transaction(() => {
  for (const u of before) {
    const lower = u.email.trim().toLowerCase();
    if (lower !== u.email) {
      db.prepare("UPDATE users SET email = ? WHERE id = ?").run(lower, u.id);
      fixed++;
    }
  }
});
tx();
console.log(`Lowercased ${fixed} email(s).`);

// Verify the configured admin can now sign in.
const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "")
  .trim()
  .toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "";

async function check() {
  if (!adminEmail) {
    console.log("No SEED_ADMIN_EMAIL set; skipping verify.");
    return;
  }
  const row = db
    .prepare("SELECT email, role, password_hash FROM users WHERE email = ?")
    .get(adminEmail) as
    | { email: string; role: string; password_hash: string }
    | undefined;
  if (!row) {
    console.log(`No user found for ${adminEmail}`);
  } else {
    const ok = adminPassword
      ? await verify(row.password_hash, adminPassword, {
          memoryCost: 19456,
          timeCost: 2,
          parallelism: 1,
        })
      : false;
    console.log(
      `Admin ${row.email} (role=${row.role}) password check: ${ok ? "PASS" : "FAIL"}`,
    );
  }
  db.close();
}

check();
