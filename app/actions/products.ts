"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { products, CATEGORIES } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import {
  deleteStored,
  isZipMagic,
  MAX_COVER_BYTES,
  MAX_ZIP_BYTES,
  saveCover,
  saveZip,
} from "@/lib/storage";
import { newId, parseTagInput, slugify } from "@/lib/utils";
import { validateIconJson } from "@/lib/icon";

/**
 * Read + validate the icon JSON from the form.
 * Returns the normalized JSON string, null (cleared/absent), or an error.
 */
function readIconData(
  formData: FormData,
): { ok: true; value: string | null } | { ok: false; error: string } {
  const raw = String(formData.get("iconData") ?? "").trim();
  if (!raw) return { ok: true, value: null };
  const result = validateIconJson(raw);
  if (!result.ok || !result.icon) {
    return { ok: false, error: `Icon: ${result.error ?? "invalid JSON"}` };
  }
  return { ok: true, value: JSON.stringify(result.icon) };
}

async function ensureAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/login?next=/admin");
  return user;
}

export interface ProductFormState {
  error?: string;
}

const fieldsSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  summary: z.string().trim().min(5, "Summary is required").max(200),
  description: z.string().trim().max(5000).default(""),
  priceCents: z.coerce.number().int().min(1).max(100000).default(99),
});

function readFields(formData: FormData) {
  return fieldsSchema.safeParse({
    title: formData.get("title"),
    summary: formData.get("summary"),
    description: formData.get("description") ?? "",
    priceCents: formData.get("priceCents") ?? 99,
  });
}

/** Read the checked aisles. Requires at least one. */
function readCategories(
  formData: FormData,
): { ok: true; list: (typeof CATEGORIES)[number][] } | { ok: false; error: string } {
  const list = Array.from(
    new Set(
      formData
        .getAll("categories")
        .map(String)
        .filter((c): c is (typeof CATEGORIES)[number] =>
          (CATEGORIES as readonly string[]).includes(c),
        ),
    ),
  );
  if (list.length === 0) {
    return { ok: false, error: "Pick at least one aisle" };
  }
  return { ok: true, list };
}

async function bufferFromFile(file: File): Promise<Buffer> {
  return Buffer.from(await file.arrayBuffer());
}

/** Validate + persist an uploaded zip. Returns stored metadata. */
async function handleZipUpload(file: File) {
  if (file.size > MAX_ZIP_BYTES) {
    throw new Error("Zip file is too large (max 50 MB)");
  }
  if (!file.name.toLowerCase().endsWith(".zip")) {
    throw new Error("Tool file must be a .zip");
  }
  const buf = await bufferFromFile(file);
  if (!isZipMagic(buf)) {
    throw new Error("That file does not look like a valid .zip");
  }
  const zipFilePath = await saveZip(buf);
  return {
    zipFilePath,
    zipOriginalName: file.name,
    zipSizeBytes: buf.length,
  };
}

async function handleCoverUpload(file: File): Promise<string> {
  if (file.size > MAX_COVER_BYTES) {
    throw new Error("Cover image is too large (max 5 MB)");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Cover must be an image");
  }
  const buf = await bufferFromFile(file);
  return saveCover(buf, file.name);
}

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  let slug = slugify(base) || newId().slice(0, 8);
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, slug))
      .get();
    if (!existing || existing.id === ignoreId) return slug;
    n += 1;
    slug = `${slugify(base)}-${n}`;
  }
}

export async function createProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await ensureAdmin();

  const parsed = readFields(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid fields" };
  }

  const zipFile = formData.get("zip");
  if (!(zipFile instanceof File) || zipFile.size === 0) {
    return { error: "A .zip tool file is required" };
  }

  const cats = readCategories(formData);
  if (!cats.ok) return { error: cats.error };

  const icon = readIconData(formData);
  if (!icon.ok) return { error: icon.error };

  let zipMeta: Awaited<ReturnType<typeof handleZipUpload>>;
  let coverPath: string | null = null;
  try {
    zipMeta = await handleZipUpload(zipFile);
    const cover = formData.get("cover");
    if (cover instanceof File && cover.size > 0) {
      coverPath = await handleCoverUpload(cover);
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Upload failed" };
  }

  const slug = await uniqueSlug(
    String(formData.get("slug") || parsed.data.title),
  );
  const now = Date.now();

  await db.insert(products).values({
    id: newId(),
    slug,
    title: parsed.data.title,
    summary: parsed.data.summary,
    description: parsed.data.description,
    priceCents: parsed.data.priceCents,
    category: cats.list[0],
    categories: JSON.stringify(cats.list),
    tags: JSON.stringify(parseTagInput(String(formData.get("tags") ?? ""))),
    coverImagePath: coverPath,
    iconData: icon.value,
    zipFilePath: zipMeta.zipFilePath,
    zipOriginalName: zipMeta.zipOriginalName,
    zipSizeBytes: zipMeta.zipSizeBytes,
    published: formData.get("published") === "on",
    createdAt: now,
    updatedAt: now,
  });

  revalidatePath("/admin/products");
  revalidatePath("/tools");
  redirect("/admin/products");
}

export async function updateProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await ensureAdmin();

  const id = String(formData.get("id") ?? "");
  const current = await db.select().from(products).where(eq(products.id, id)).get();
  if (!current) return { error: "Product not found" };

  const parsed = readFields(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid fields" };
  }

  const cats = readCategories(formData);
  if (!cats.ok) return { error: cats.error };

  const icon = readIconData(formData);
  if (!icon.ok) return { error: icon.error };

  let newZip: Awaited<ReturnType<typeof handleZipUpload>> | null = null;
  let newCover: string | null = null;
  try {
    const zipFile = formData.get("zip");
    if (zipFile instanceof File && zipFile.size > 0) {
      newZip = await handleZipUpload(zipFile);
    }
    const cover = formData.get("cover");
    if (cover instanceof File && cover.size > 0) {
      newCover = await handleCoverUpload(cover);
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Upload failed" };
  }

  const slug = await uniqueSlug(
    String(formData.get("slug") || parsed.data.title),
    id,
  );

  await db
    .update(products)
    .set({
      slug,
      title: parsed.data.title,
      summary: parsed.data.summary,
      description: parsed.data.description,
      priceCents: parsed.data.priceCents,
      category: cats.list[0],
      categories: JSON.stringify(cats.list),
      tags: JSON.stringify(parseTagInput(String(formData.get("tags") ?? ""))),
      published: formData.get("published") === "on",
      iconData: icon.value,
      ...(newZip
        ? {
            zipFilePath: newZip.zipFilePath,
            zipOriginalName: newZip.zipOriginalName,
            zipSizeBytes: newZip.zipSizeBytes,
          }
        : {}),
      ...(newCover ? { coverImagePath: newCover } : {}),
      updatedAt: Date.now(),
    })
    .where(eq(products.id, id));

  // Clean up replaced files after the row is updated.
  if (newZip && current.zipFilePath) await deleteStored(current.zipFilePath);
  if (newCover && current.coverImagePath) await deleteStored(current.coverImagePath);

  revalidatePath("/admin/products");
  revalidatePath("/tools");
  revalidatePath(`/tools/${slug}`);
  redirect("/admin/products");
}

export async function togglePublish(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  const current = await db
    .select({ published: products.published })
    .from(products)
    .where(eq(products.id, id))
    .get();
  if (!current) return;
  await db
    .update(products)
    .set({ published: !current.published, updatedAt: Date.now() })
    .where(eq(products.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/tools");
}

export async function deleteProduct(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  const current = await db.select().from(products).where(eq(products.id, id)).get();
  if (!current) return;

  await db.delete(products).where(eq(products.id, id));
  await deleteStored(current.zipFilePath);
  await deleteStored(current.coverImagePath);

  revalidatePath("/admin/products");
  revalidatePath("/tools");
}
