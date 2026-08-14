import type { ReactNode } from "react";
import type { LocalizedText, Language } from "@resume/schema";
import { pickText } from "@resume/schema";

/** 按当前语言渲染双语文本 */
export function Text({ value, lang, className }: { value?: LocalizedText | null; lang: Language; className?: string }) {
  const text = pickText(value, lang);
  if (!text) return null;
  return <span className={className}>{text}</span>;
}

/** 章节标题 */
export function Section({
  title,
  children,
  compact = false,
}: {
  title: string;
  children?: ReactNode;
  compact?: boolean;
}) {
  if (!children) return null;
  return (
    <section className="mb-3">
      <h2 className={`font-bold text-slate-800 border-b-2 border-slate-700 ${compact ? "text-sm mb-1 pb-0.5" : "text-base mb-2 pb-1"}`}>
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}

/** 日期范围：ISO 月格式 → 展示格式 */
export function DateRange({ start, end, lang }: { start?: string; end?: string; lang: Language }) {
  if (!start && !end) return null;
  const fmt = (d?: string) => {
    if (!d) return "";
    // 支持 "2021-06" 或 "2021.06" 或 "2021" 或 "至今/Present"
    const m = d.match(/^(\d{4})[-./]?(\d{1,2})?/);
    if (!m) return d;
    const year = m[1];
    const month = m[2];
    if (!month) return year;
    if (lang === "zh") return `${year}.${month.padStart(2, "0")}`;
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${monthNames[parseInt(month, 10) - 1]} ${year}`;
  };
  const now = lang === "zh" ? "至今" : "Present";
  const s = fmt(start);
  const e = end ? (end.toLowerCase().includes("present") || end.includes("至今") ? now : fmt(end)) : "";
  if (!s && !e) return null;
  return (
    <span className="text-xs text-slate-500 whitespace-nowrap">
      {s}
      {s && e && " – "}
      {e}
    </span>
  );
}

/** 项目符号列表 */
export function BulletList({ items, lang }: { items?: LocalizedText[] | null; lang: Language }) {
  if (!items || items.length === 0) return null;
  const lines = items
    .map((item) => pickText(item, lang))
    .filter(Boolean);
  if (lines.length === 0) return null;
  return (
    <ul className="list-disc pl-4 space-y-0.5">
      {lines.map((line, i) => (
        <li key={i} className="text-[13px] leading-snug text-slate-700">
          {line}
        </li>
      ))}
    </ul>
  );
}
