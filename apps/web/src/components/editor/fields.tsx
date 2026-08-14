"use client";

import type { ReactNode } from "react";
import type { LocalizedText, Language } from "@resume/schema";
import { pickText } from "@resume/schema";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-slate-600 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-slate-400 mt-0.5">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500";

export function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      className={inputCls}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      className={`${inputCls} resize-y`}
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** 编辑 LocalizedText 的某个语言字段 */
export function localizedField(
  value: LocalizedText | undefined,
  lang: Language,
  newText: string
): LocalizedText {
  return { ...(value ?? {}), [lang]: newText };
}

/**
 * 多行文本 ↔ LocalizedText[]（每行一个 bullet）
 * 编辑当前语言的内容，保留另一语言
 */
export function BulletTextArea({
  items,
  lang,
  onChange,
  placeholder,
}: {
  items?: LocalizedText[] | null;
  lang: Language;
  onChange: (items: LocalizedText[]) => void;
  placeholder?: string;
}) {
  const current = (items ?? []).map((it) => pickText(it, lang)).join("\n");
  return (
    <TextArea
      value={current}
      placeholder={placeholder}
      rows={4}
      onChange={(text) => {
        const lines = text
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const merged = lines.map((line) => {
          const idx = (items ?? []).findIndex((it) => pickText(it, lang) === line);
          if (idx >= 0) return localizedField(items![idx], lang, line);
          return { [lang]: line } as LocalizedText;
        });
        onChange(merged);
      }}
    />
  );
}

export function Card({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2 relative">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{title}</span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-[11px] text-red-500 hover:text-red-700 hover:underline"
          >
            删除
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-md border border-dashed border-slate-300 py-1.5 text-xs text-slate-500 hover:border-slate-500 hover:text-slate-700 transition-colors"
    >
      + {label}
    </button>
  );
}
