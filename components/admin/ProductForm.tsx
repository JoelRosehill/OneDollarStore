"use client";

import { useActionState, useRef } from "react";
import Link from "next/link";
import { SubmitButton } from "@/components/SubmitButton";
import { IconStudio } from "@/components/admin/IconStudio";
import { MarkdownField } from "@/components/admin/MarkdownField";
import {
  createProduct,
  updateProduct,
  type ProductFormState,
} from "@/app/actions/products";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  productAisles,
  type Category,
  type Product,
} from "@/lib/db/schema";
import { parseTags, tagsToInput } from "@/lib/utils";

const initial: ProductFormState = {};

export function ProductForm({ product }: { product?: Product }) {
  const isEdit = Boolean(product);
  const action = isEdit ? updateProduct : createProduct;
  const [state, formAction] = useActionState(action, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const checkedAisles: Category[] = product
    ? productAisles(product)
    : ["programming"];

  return (
    <form ref={formRef} action={formAction} className="flex max-w-2xl flex-col gap-5">
      {isEdit && <input type="hidden" name="id" value={product!.id} />}

      <div>
        <label htmlFor="title" className="field-label">
          Title
        </label>
        <input
          id="title"
          name="title"
          className="field-input"
          defaultValue={product?.title}
          required
          placeholder="JSON Janitor"
        />
      </div>

      <div>
        <label htmlFor="summary" className="field-label">
          Summary
        </label>
        <input
          id="summary"
          name="summary"
          className="field-input"
          defaultValue={product?.summary}
          required
          placeholder="One sharp sentence for the shelf."
        />
      </div>

      <MarkdownField defaultValue={product?.description} />

      <div>
        <span className="field-label">Aisles (pick one or more)</span>
        <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {CATEGORIES.map((c) => (
            <label
              key={c}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-walnut-600 px-3 py-2 hover:border-walnut-500"
            >
              <input
                type="checkbox"
                name="categories"
                value={c}
                defaultChecked={checkedAisles.includes(c)}
                className="h-4 w-4 accent-[var(--color-vermilion-500)]"
              />
              <span className="text-sm font-semibold text-chalk">
                {CATEGORY_LABELS[c]}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="max-w-[12rem]">
        <label htmlFor="priceCents" className="field-label">
          Price (cents)
        </label>
        <input
          id="priceCents"
          name="priceCents"
          type="number"
          min={1}
          className="field-input"
          defaultValue={product?.priceCents ?? 99}
        />
      </div>

      <div>
        <label htmlFor="tags" className="field-label">
          Tags (comma separated)
        </label>
        <input
          id="tags"
          name="tags"
          className="field-input"
          defaultValue={product ? tagsToInput(parseTags(product.tags)) : ""}
          placeholder="cli, json, data"
        />
      </div>

      <div>
        <label htmlFor="zip" className="field-label">
          Tool file (.zip){" "}
          {isEdit && (
            <span className="font-normal text-chalk-dim">
              — leave empty to keep the current file
            </span>
          )}
        </label>
        <input
          id="zip"
          name="zip"
          type="file"
          accept=".zip,application/zip"
          className="field-input"
          required={!isEdit}
        />
        {isEdit && product?.zipOriginalName && (
          <p className="mt-1 text-xs text-chalk-dim">
            Current: {product.zipOriginalName}
          </p>
        )}
      </div>

      <IconStudio formRef={formRef} initialValue={product?.iconData ?? ""} />

      <div>
        <label htmlFor="cover" className="field-label">
          Cover image{" "}
          <span className="font-normal text-chalk-dim">
            — optional, used only when no pixel icon is set
          </span>
        </label>
        <input
          id="cover"
          name="cover"
          type="file"
          accept="image/*"
          className="field-input"
        />
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="published"
          defaultChecked={product?.published ?? false}
          className="h-4 w-4 accent-[var(--color-vermilion-500)]"
        />
        <span className="text-sm font-semibold text-chalk">
          Published (visible in the store)
        </span>
      </label>

      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <SubmitButton pendingText="Saving..." className="sign-btn">
          {isEdit ? "Save changes" : "Add to shelf"}
        </SubmitButton>
        <Link href="/admin/products" className="wood-btn">
          Cancel
        </Link>
      </div>
    </form>
  );
}
