"use client";

import { useMemo, useState } from "react";
import { bodyFont } from "@/lib/typography";

function normalizeTag(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

export default function TagInput({
  value = [],
  onChange,
  placeholder = "Type and press Enter",
  maxTags = 20,
  maxTagLength = 40,
}) {
  const [inputValue, setInputValue] = useState("");

  const tags = useMemo(() => {
    return Array.isArray(value)
      ? value.map((item) => normalizeTag(item)).filter(Boolean)
      : [];
  }, [value]);

  const pushTag = (raw) => {
    const next = normalizeTag(raw);
    if (!next || next.length > maxTagLength) return;
    if (tags.length >= maxTags) return;

    const duplicate = tags.some((item) => item.toLowerCase() === next.toLowerCase());
    if (duplicate) return;

    onChange?.([...tags, next]);
  };

  const handleCommitInput = () => {
    if (!inputValue.trim()) return;
    pushTag(inputValue);
    setInputValue("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === "Tab" || event.key === ",") {
      event.preventDefault();
      handleCommitInput();
      return;
    }

    if (event.key === "Backspace" && !inputValue && tags.length > 0) {
      onChange?.(tags.slice(0, -1));
    }
  };

  const handleRemove = (index) => {
    const next = tags.filter((_, i) => i !== index);
    onChange?.(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex min-h-11 w-full flex-wrap items-center gap-2 rounded-xl border border-slate-700 bg-[#071423] px-3 py-2 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20">
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            className={`${bodyFont.className} inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-200`}
          >
            {tag}
            <button
              type="button"
              onClick={() => handleRemove(index)}
              aria-label={`Remove ${tag}`}
              className="rounded-full p-0.5 text-cyan-200 transition hover:bg-cyan-500/20 hover:text-white"
            >
              x
            </button>
          </span>
        ))}

        <input
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleCommitInput}
          placeholder={placeholder}
          className={`${bodyFont.className} min-w-35 flex-1 bg-transparent py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none`}
        />
      </div>

      <p className={`${bodyFont.className} text-xs text-slate-500`}>
        Press Enter, Tab, or comma to add a skill. {tags.length}/{maxTags}
      </p>
    </div>
  );
}
