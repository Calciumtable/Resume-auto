/**
 * 管道 4：定制 —— 根据岗位 JD 优化简历（关键词匹配 + 亮点改写）
 */

import { z } from "zod";
import type { Resume } from "@resume/schema";
import { jsonPipe, PROMPTS, type PipeContext } from "../pipeline";
import type { PipelineResult } from "../types";

export interface TailorInput {
  resume: Resume;
  /** 岗位 JD 文本 */
  jd: string;
  language: "zh" | "en";
}

const tailorOutputSchema = z.object({
  matchedKeywords: z.array(z.string()),
  suggestedSummary: z
    .union([z.string(), z.object({ zh: z.string().optional(), en: z.string().optional() })])
    .optional(),
  suggestedHighlights: z.array(
    z.union([z.string(), z.object({ zh: z.string().optional(), en: z.string().optional() })])
  ),
  suggestedSkills: z.array(
    z.object({
      name: z.string(),
      level: z.string().optional(),
    })
  ),
});

export type TailorOutput = z.infer<typeof tailorOutputSchema>;

export async function tailorToJob(
  ctx: PipeContext,
  input: TailorInput
): Promise<PipelineResult<TailorOutput>> {
  const { resume, jd, language } = input;

  const resumeBrief = JSON.stringify(
    {
      basics: { name: resume.basics.name, label: resume.basics.label, summary: resume.basics.summary },
      work: resume.work.map((w) => ({
        company: w.company,
        position: w.position,
        highlights: w.highlights,
      })),
      skills: resume.skills,
      projects: resume.projects.map((p) => ({ name: p.name, description: p.description, highlights: p.highlights })),
    },
    null,
    2
  );

  const userContent = `【我的简历】
${resumeBrief}

【目标岗位 JD】
${jd.slice(0, 6000)}

---
请针对该 JD 优化我的简历，输出 JSON：
{"matchedKeywords": ["从 JD 提取的关键词"], "suggestedSummary": "优化后的个人简介（${language === "zh" ? "中文" : "英文"}）", "suggestedHighlights": ["2-4 条优化后的亮点"], "suggestedSkills": [{"name": "技能名", "level": "熟练度"}]}
要求：只基于我简历中已有的经历改写，不编造新经历。`;

  return jsonPipe(ctx, PROMPTS.tailor, userContent, tailorOutputSchema);
}
