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
  variant = "rule",
}: {
  title: string;
  children?: ReactNode;
  compact?: boolean;
  /** rule：经典粗下划线；accent：左侧竖条 + 细线；plain：仅文字 */
  variant?: "rule" | "accent" | "plain";
}) {
  if (!children) return null;
  const size = compact ? "text-[12px] mb-2 pb-1" : "text-[13px] mb-2.5 pb-1.5";
  const styles = {
    rule: "border-b-2 border-slate-700 font-bold tracking-wide text-slate-800",
    accent: "flex items-center gap-2 border-b border-slate-200 font-bold uppercase tracking-[0.12em] text-slate-800",
    plain: "font-bold uppercase tracking-[0.12em] text-slate-800",
  };
  return (
    <section className={compact ? "mb-4" : "mb-5"}>
      <h2 className={`${size} ${styles[variant]}`}>
        {variant === "accent" && <span className="h-3.5 w-1 rounded-full bg-indigo-500" />}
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
    <ul className="space-y-1">
      {lines.map((line, i) => (
        <li key={i} className="flex gap-2 text-[13px] leading-snug text-slate-700">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-400" />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}
