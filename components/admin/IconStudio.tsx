"use client";

import { useMemo, useState, type RefObject } from "react";
import { Copy, Check, Sparkle } from "@phosphor-icons/react";
import { PixelIcon } from "@/components/PixelIcon";
import { buildIconPrompt, validateIconJson } from "@/lib/icon";

export function IconStudio({
  formRef,
  initialValue = "",
}: {
  formRef: RefObject<HTMLFormElement | null>;
  initialValue?: string;
}) {
  const [value, setValue] = useState(initialValue);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => (value.trim() ? validateIconJson(value) : { ok: false as const }),
    [value],
  );

  function currentPrompt() {
    const form = formRef.current;
    const data = form ? new FormData(form) : null;
    const title = (data?.get("title") as string) ?? "";
    const summary = (data?.get("summary") as string) ?? "";
    return buildIconPrompt(title, summary);
  }

  async function copyPrompt() {
    const prompt = currentPrompt();
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      // Clipboard blocked: fall through; the prompt is shown below to copy by hand.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="rounded-[10px] border border-walnut-600 bg-walnut-900/40 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 font-display font-bold text-chalk">
            <Sparkle size={18} className="text-vermilion-400" weight="fill" />
            Pixel-art icon
          </p>
          <p className="mt-0.5 text-xs text-chalk-dim">
            Copy the prompt, paste it into any AI, then paste its JSON back here.
          </p>
        </div>

        {/* Live preview */}
        <div className="shrink-0">
          {result.ok && result.icon ? (
            <PixelIcon
              icon={result.icon}
              className="h-20 w-20 overflow-hidden rounded-[16px] ring-1 ring-black/30"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-[16px] border border-dashed border-walnut-600 text-center text-[10px] text-chalk-dim">
              icon
              <br />
              preview
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyPrompt}
          className="wood-btn px-3 py-1.5 text-sm"
        >
          {copied ? (
            <>
              <Check size={16} weight="bold" /> Copied prompt
            </>
          ) : (
            <>
              <Copy size={16} /> Copy AI prompt
            </>
          )}
        </button>
        {value.trim() && (
          <button
            type="button"
            onClick={() => setValue("")}
            className="wood-btn px-3 py-1.5 text-sm"
          >
            Clear icon
          </button>
        )}
      </div>

      <textarea
        name="iconData"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={4}
        spellCheck={false}
        className="field-input mt-3 font-mono text-xs"
        placeholder='Paste the AI JSON here, e.g. {"size":16,"background":"#2a1e16","palette":["transparent","#e0512f"],"pixels":[[...]]}'
      />

      {value.trim() && !result.ok && (
        <p className="field-error">{result.error ?? "Invalid icon JSON"}</p>
      )}
      {result.ok && (
        <p className="mt-1 text-xs text-sage-500">Looks good. This icon will be the cover art.</p>
      )}

      <details className="mt-3 text-xs text-chalk-dim">
        <summary className="cursor-pointer select-none">
          Prompt not copying? Show it to copy manually
        </summary>
        <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-walnut-900 p-3 text-[11px] leading-relaxed text-chalk-dim">
          {currentPrompt()}
        </pre>
      </details>
    </div>
  );
}
