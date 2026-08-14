/**
 * 管道 5：翻译 —— 生成另一语言版本的简历内容
 * 输出整份简历，前端 merge 到原简历（保留原语言字段）
 */

import { z } from "zod";
import type { Resume } from "@resume/schema";
import { jsonPipe, PROMPTS, type PipeContext } from "../pipeline";
import type { PipelineResult } from "../types";

export interface TranslateInput {
  resume: Resume;
  /** 目标语言 */
  targetLang: "zh" | "en";
}

const localized = z.union([
  z.string(),
  z.object({ zh: z.string().optional(), en: z.string().optional() }),
]);

const translatedResumeSchema = z.object({
  basics: z
    .object({
      name: z.string().optional(),
      label: z.string().optional(),
      summary: localized.optional(),
    })
    .optional(),
  work: z
    .array(
      z.object({
        company: z.string().optional(),
        position: z.string().optional(),
        summary: localized.optional(),
        highlights: z.array(localized).optional(),
      })
    )
    .optional(),
  projects: z
    .array(
      z.object({
        name: z.string().optional(),
        description: localized.optional(),
        highlights: z.array(localized).optional(),
        keywords: z.array(localized).optional(),
      })
    )
    .optional(),
  skills: z
    .array(
      z.object({
        name: z.string().optional(),
        keywords: z.array(localized).optional(),
      })
    )
    .optional(),
});

type TranslatedResume = z.infer<typeof translatedResumeSchema>;

export async function translateResume(
  ctx: PipeContext,
  input: TranslateInput
): Promise<PipelineResult<TranslatedResume>> {
  const target = input.targetLang;
  const brief = JSON.stringify(
    {
      basics: input.resume.basics,
      work: input.resume.work,
      projects: input.resume.projects,
      skills: input.resume.skills,
    },
    null,
    2
  );

  const userContent = `请将以下简历内容翻译成${target === "zh" ? "中文" : "英文"}。
翻译要求：
- 文本字段输出对象 {"zh": "...", "en": "..."}，${target} 字段填翻译结果，另一语言字段留空或不输出
- 公司名/人名/URL/日期等专有信息保持原样
- 输出结构与输入的 JSON 结构一致

【待翻译内容】
${brief.slice(0, 12000)}`;

  return jsonPipe(ctx, PROMPTS.translate, userContent, translatedResumeSchema, { temperature: 0.2 });
}

/** 把翻译结果 merge 进原简历：只填充目标语言字段，不覆盖原语言 */
export function mergeTranslated(base: Resume, translated: TranslatedResume, targetLang: "zh" | "en"): Resume {
  const out = structuredClone(base);
  const fill = (cur: { zh?: string; en?: string } | undefined, val: unknown): { zh?: string; en?: string } | undefined => {
    if (typeof val === "string") return { ...(cur ?? {}), [targetLang]: val };
    if (val && typeof val === "object") {
      const obj = val as { zh?: string; en?: string };
      return { ...(cur ?? {}), [targetLang]: (obj[targetLang] || obj.zh || obj.en) ?? "" };
    }
    return cur;
  };

  if (translated.basics?.summary) out.basics.summary = fill(out.basics.summary, translated.basics.summary);
  if (translated.basics?.label) out.basics.label = translated.basics.label;

  translated.work?.forEach((tw, i) => {
    if (!out.work[i]) return;
    if (tw.summary) out.work[i].summary = fill(out.work[i].summary, tw.summary);
    if (tw.highlights) {
      out.work[i].highlights = (out.work[i].highlights ?? []).map((h, j) => fill(h, tw.highlights?.[j]) ?? h);
    }
  });

  translated.projects?.forEach((tp, i) => {
    if (!out.projects[i]) return;
    if (tp.description) out.projects[i].description = fill(out.projects[i].description, tp.description);
    if (tp.highlights) {
      out.projects[i].highlights = (out.projects[i].highlights ?? []).map((h, j) => fill(h, tp.highlights?.[j]) ?? h);
    }
    if (tp.keywords) {
      out.projects[i].keywords = (out.projects[i].keywords ?? []).map((k, j) => fill(k, tp.keywords?.[j]) ?? k);
    }
  });

  return out;
}
