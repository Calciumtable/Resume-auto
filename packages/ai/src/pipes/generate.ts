/**
 * 管道 2：生成 —— 根据用户对话/要点，生成一份完整简历
 */

import type { Resume } from "@resume/schema";
import { emptyResume, resumeSchema } from "@resume/schema";
import { jsonPipe, PROMPTS, type PipeContext } from "../pipeline";
import type { PipelineResult } from "../types";

export interface GenerateInput {
  /** 用户提供的要点/对话内容 */
  points: string;
  language: "zh" | "en";
}

export async function generateResume(
  ctx: PipeContext,
  input: GenerateInput
): Promise<PipelineResult<Resume>> {
  const userContent = `请根据以下要点生成一份完整简历 JSON（缺失模块用空数组）：
---
${input.points.slice(0, 12000)}
---
要求：
- 字段参考：basics{name,label,email,phone,location{city},url,summary,profiles[]}, work[]{company,position,startDate,endDate,summary,highlights[]}, education[]{institution,area,studyType,startDate,endDate,score}, skills[]{name,level}, projects[]{name,description,highlights[],keywords[]}
- 文本字段用对象形式 {"zh": "...", "en": "..."}，优先填 ${input.language === "zh" ? "zh" : "en"} 字段
- startDate/endDate 用 "YYYY-MM" 格式，仍在职用 "至今"
- 只使用用户提供的信息，缺失的信息留空
- 输出 JSON 中不要包含 meta 字段`;

  const result = await jsonPipe(ctx, PROMPTS.generate, userContent, resumeSchema);

  if (result.ok) {
    const base = emptyResume();
    const data = result.data as unknown as Resume;
    const merged: Resume = {
      ...base,
      ...data,
      basics: { ...base.basics, ...data.basics },
      schema: "resume-auto/1",
      meta: { ...base.meta, ...data.meta },
    };
    return { ok: true, data: merged };
  }
  return result;
}
