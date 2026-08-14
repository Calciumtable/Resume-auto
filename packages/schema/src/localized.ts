/**
 * 双语文本类型（本项目核心扩展点之一）
 *
 * 简历中的每段自由文本（summary、highlights 等）都可能是单语或双语：
 * - 纯字符串形式: "5 年前端开发经验"
 * - 对象形式: { zh: "...", en: "..." }
 *
 * 所有输入统一 normalize 为对象形式存储，渲染时按当前语言取对应值。
 */

export type Language = "zh" | "en";

export interface LocalizedText {
  zh?: string;
  en?: string;
}

/** 接受 string 或 LocalizedText 的宽松输入 */
export type LocalizedInput = string | LocalizedText;

/** 将宽松输入归一化为 LocalizedText 对象（纯字符串视为 zh） */
export function toLocalized(input: LocalizedInput | undefined | null): LocalizedText {
  if (input == null) return {};
  if (typeof input === "string") return { zh: input };
  return {
    zh: input.zh || undefined,
    en: input.en || undefined,
  };
}

/** 取指定语言的文本，缺省时回退到另一语言 */
export function pickText(lt: LocalizedText | undefined | null, lang: Language): string {
  if (!lt) return "";
  if (lang === "zh") return lt.zh ?? lt.en ?? "";
  return lt.en ?? lt.zh ?? "";
}

/** 判断是否有任一语言的内容 */
export function hasText(lt: LocalizedText | undefined | null): boolean {
  return Boolean(lt && (lt.zh || lt.en));
}

/** 判断两个 LocalizedText 是否都为空 */
export function isEmptyText(lt: LocalizedText | undefined | null): boolean {
  return !hasText(lt);
}
