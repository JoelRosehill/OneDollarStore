import "server-only";
import {
  createReadStream,
  existsSync,
  mkdirSync,
} from "node:fs";
import { rename, unlink, writeFile, stat } from "node:fs/promises";
import { join, extname, relative, resolve, isAbsolute } from "node:path";
import { randomUUID } from "node:crypto";

const STORAGE_DIR = process.env.STORAGE_DIR ?? "./storage";
const ZIP_DIR = join(STORAGE_DIR, "zips");
const COVER_DIR = join(STORAGE_DIR, "covers");

export const MAX_ZIP_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_COVER_BYTES = 5 * 1024 * 1024; // 5 MB

function ensureDirs() {
  for (const dir of [ZIP_DIR, COVER_DIR]) {
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  }
}

/** True if the buffer begins with the ZIP local-file-header magic bytes. */
export function isZipMagic(buf: Buffer): boolean {
  // PK\x03\x04 (normal) or PK\x05\x06 (empty archive) or PK\x07\x08 (spanned)
  return (
    buf.length >= 4 &&
    buf[0] === 0x50 &&
    buf[1] === 0x4b &&
    (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07)
  );
}

const COVER_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export function coverContentType(path: string): string {
  return COVER_MIME[extname(path).toLowerCase()] ?? "application/octet-stream";
}

/** Write a zip atomically (temp file -> rename). Returns the stored relative path. */
export async function saveZip(buffer: Buffer): Promise<string> {
  ensureDirs();
  const filename = `${randomUUID()}.zip`;
  const finalPath = join(ZIP_DIR, filename);
  const tmpPath = `${finalPath}.tmp-${randomUUID()}`;
  await writeFile(tmpPath, buffer);
  await rename(tmpPath, finalPath);
  return `zips/${filename}`;
}

export async function saveCover(
  buffer: Buffer,
  originalName: string,
): Promise<string> {
  ensureDirs();
  let ext = extname(originalName).toLowerCase();
  if (!COVER_MIME[ext]) ext = ".png";
  const filename = `${randomUUID()}${ext}`;
  const finalPath = join(COVER_DIR, filename);
  const tmpPath = `${finalPath}.tmp-${randomUUID()}`;
  await writeFile(tmpPath, buffer);
  await rename(tmpPath, finalPath);
  return `covers/${filename}`;
}

function absolutePath(relPath: string): string {
  // Accept stored paths regardless of OS separator (DB may hold "zips/x" or "zips\\x").
  const normalized = relPath.replace(/\\/g, "/");
  const base = resolve(STORAGE_DIR);
  const full = resolve(base, normalized);
  // Guard against path traversal: the resolved path must stay within STORAGE_DIR.
  const rel = relative(base, full);
  if (rel.startsWith("..") || isAbsolute(rel)) {
    throw new Error("Refusing to access path outside storage dir");
  }
  return full;
}

export async function deleteStored(relPath: string | null | undefined) {
  if (!relPath) return;
  try {
    await unlink(absolutePath(relPath));
  } catch {
    // best-effort
  }
}

export async function statStored(relPath: string) {
  return stat(absolutePath(relPath));
}

export function streamStored(relPath: string): NodeJS.ReadableStream {
  return createReadStream(absolutePath(relPath));
}

export function storedExists(relPath: string): boolean {
  try {
    return existsSync(absolutePath(relPath));
  } catch {
    return false;
  }
}
