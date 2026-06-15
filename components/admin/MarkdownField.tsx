"use client";

import { useState } from "react";
import { MarkdownLogo } from "@phosphor-icons/react";
import { Markdown } from "@/components/Markdown";

export function MarkdownField({
  defaultValue = "",
}: {
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");

  return (
    <div>
      <div className="flex items-end justify-between">
        <label htmlFor="description" className="field-label">
          Description{" "}
          <span className="inline-flex items-center gap-1 font-normal text-chalk-dim">
            <MarkdownLogo size={15} /> Markdown supported
          </span>
        </label>
        <div className="mb-1 flex gap-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("write")}
            className={`rounded-md px-2 py-1 ${tab === "write" ? "bg-walnut-600 text-chalk" : "text-chalk-dim hover:text-chalk"}`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`rounded-md px-2 py-1 ${tab === "preview" ? "bg-walnut-600 text-chalk" : "text-chalk-dim hover:text-chalk"}`}
          >
            Preview
          </button>
        </div>
      </div>

      {/* Keep the textarea mounted (so its value posts) but hide it in preview. */}
      <textarea
        id="description"
        name="description"
        rows={10}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        spellCheck={false}
        className={`field-input font-mono text-sm ${tab === "preview" ? "hidden" : ""}`}
        placeholder={"## Heading\n\nWhat the tool does. **Bold**, _italic_, and:\n\n- a bullet\n- another\n\n`inline code`, [a link](https://example.com)"}
      />

      {tab === "preview" && (
        <div className="field-input min-h-[12rem] bg-walnut-900/40">
          {value.trim() ? (
            <Markdown>{value}</Markdown>
          ) : (
            <p className="text-sm text-chalk-dim">Nothing to preview yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
