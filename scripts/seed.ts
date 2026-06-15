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

// Normalize to match login/registration, which lowercase the email.
const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@onedollarstore.test")
  .trim()
  .toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "changeme-admin-123";
const adminName = process.env.SEED_ADMIN_NAME ?? "Shopkeeper";

const ARGON = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

// --- A couple of example pixel-art icons (the rest are added via the admin
// Icon Studio). Drawn procedurally so they are clean and recognizable. ---
type Icon = {
  size: number;
  background: string;
  palette: string[];
  pixels: number[][];
};

function blankGrid(size: number): number[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => 0));
}

// Contrast Cop: a circle split into light / accent halves.
function contrastIcon(): Icon {
  const size = 16;
  const px = blankGrid(size);
  const c = 7.5;
  const r = 7;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - c;
      const dy = y - c;
      if (dx * dx + dy * dy <= r * r) px[y][x] = x < c ? 1 : 2;
    }
  }
  return { size, background: "#20262b", palette: ["transparent", "#f2efe6", "#e0512f"], pixels: px };
}

// Palette Smith: four paint blobs in a 2x2.
function paletteIcon(): Icon {
  const size = 16;
  const px = blankGrid(size);
  const blobs = [
    { cx: 5, cy: 5, color: 1 },
    { cx: 11, cy: 5, color: 2 },
    { cx: 5, cy: 11, color: 3 },
    { cx: 11, cy: 11, color: 4 },
  ];
  for (const b of blobs) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - b.cx;
        const dy = y - b.cy;
        if (dx * dx + dy * dy <= 9) px[y][x] = b.color;
      }
    }
  }
  return {
    size,
    background: "#2a1e16",
    palette: ["transparent", "#e0512f", "#9db18a", "#d6b25e", "#7aa6d6"],
    pixels: px,
  };
}

const SEED_ICONS: Record<string, Icon> = {
  "contrast-cop": contrastIcon(),
  "palette-smith": paletteIcon(),
};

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
        categories: JSON.stringify([tool.category]),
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

  // Apply example icons (also refreshes them on existing rows).
  let icons = 0;
  for (const [slug, icon] of Object.entries(SEED_ICONS)) {
    const res = sqlite
      .prepare("UPDATE products SET icon_data = ?, updated_at = ? WHERE slug = ?")
      .run(JSON.stringify(icon), Date.now(), slug);
    icons += res.changes;
  }
  console.log(`Icons applied to ${icons} product(s).`);

  // A few tools live in more than one aisle (demonstrates multi-category).
  const MULTI: Record<string, string[]> = {
    "palette-smith": ["design", "everyday"],
    "favicon-foundry": ["design", "programming"],
    "unit-bazaar": ["everyday", "programming"],
  };
  for (const [slug, cats] of Object.entries(MULTI)) {
    sqlite
      .prepare(
        "UPDATE products SET category = ?, categories = ?, updated_at = ? WHERE slug = ?",
      )
      .run(cats[0], JSON.stringify(cats), Date.now(), slug);
  }

  sqlite.close();
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
