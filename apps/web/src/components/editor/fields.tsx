"use client";

import type { ReactNode } from "react";
import type { LocalizedText, Language } from "@resume/schema";
import { pickText } from "@resume/schema";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] leading-relaxed text-slate-400">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100";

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
    <div className="relative space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-shadow hover:shadow">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <span className="h-3 w-1 rounded-full bg-indigo-400" />
          {title}
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-md px-1.5 py-0.5 text-[11px] text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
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
      className="w-full rounded-xl border border-dashed border-slate-300 py-2.5 text-xs font-medium text-slate-400 transition-all hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-600"
    >
      + {label}
    </button>
  );
}
