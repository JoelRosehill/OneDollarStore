import "dotenv/config";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq } from "drizzle-orm";
import { hash } from "@node-rs/argon2";
import JSZip from "jszip";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import * as schema from "../lib/db/schema";
import { STARTER_CATALOG } from "../lib/catalog-seed";

const databaseUrl = process.env.DATABASE_URL ?? "./data/store.db";
const storageDir = process.env.STORAGE_DIR ?? "./storage";
const zipDir = join(storageDir, "zips");

const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@onedollarstore.test";
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "changeme-admin-123";
const adminName = process.env.SEED_ADMIN_NAME ?? "Shopkeeper";

const ARGON = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

async function main() {
  for (const dir of [dirname(databaseUrl), zipDir]) {
    if (dir && !existsSync(dir)) mkdirSync(dir, { recursive: true });
  }

  const sqlite = new Database(databaseUrl);
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });

  // --- Admin user ---
  const existingAdmin = db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, adminEmail))
    .get();

  if (existingAdmin) {
    console.log(`Admin already exists: ${adminEmail}`);
  } else {
    const passwordHash = await hash(adminPassword, ARGON);
    db.insert(schema.users)
      .values({
        id: randomUUID(),
        email: adminEmail,
        passwordHash,
        displayName: adminName,
        role: "admin",
        createdAt: Date.now(),
      })
      .run();
    console.log(`Created admin: ${adminEmail} (password from SEED_ADMIN_PASSWORD)`);
  }

  // --- Starter catalog ---
  let created = 0;
  let skipped = 0;
  const now = Date.now();

  for (let i = 0; i < STARTER_CATALOG.length; i++) {
    const tool = STARTER_CATALOG[i];
    const exists = db
      .select({ id: schema.products.id })
      .from(schema.products)
      .where(eq(schema.products.slug, tool.slug))
      .get();
    if (exists) {
      skipped++;
      continue;
    }

    // Build a small, valid demo zip for this tool.
    const zip = new JSZip();
    zip.file(
      "README.txt",
      `${tool.title}\n${"=".repeat(tool.title.length)}\n\n${tool.summary}\n\n${tool.description}\n\nThank you for shopping at The One Dollar Store.\n`,
    );
    zip.file(
      "run.txt",
      `This is a demo bundle for "${tool.title}".\nReplace this archive in the admin panel with your real tool.\n`,
    );
    const buffer = await zip.generateAsync({ type: "nodebuffer" });

    const zipName = `${randomUUID()}.zip`;
    await writeFile(join(zipDir, zipName), buffer);

    // Stagger createdAt so "newest" ordering is meaningful.
    const createdAt = now - (STARTER_CATALOG.length - i) * 60_000;

    db.insert(schema.products)
      .values({
        id: randomUUID(),
        slug: tool.slug,
        title: tool.title,
        summary: tool.summary,
        description: tool.description,
        priceCents: 99,
        category: tool.category,
        tags: JSON.stringify(tool.tags),
        coverImagePath: null,
        zipFilePath: join("zips", zipName),
        zipOriginalName: `${tool.slug}.zip`,
        zipSizeBytes: buffer.length,
        published: true,
        createdAt,
        updatedAt: createdAt,
      })
      .run();
    created++;
  }

  console.log(`Products: ${created} created, ${skipped} already present.`);
  sqlite.close();
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
