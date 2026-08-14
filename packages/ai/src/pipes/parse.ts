/**
 * 管道 1：解析 —— 粘贴旧简历文本 → 结构化 Resume JSON
 */

import type { Resume } from "@resume/schema";
import { emptyResume, resumeSchema } from "@resume/schema";
import { jsonPipe, PROMPTS, type PipeContext } from "../pipeline";
import type { PipelineResult } from "../types";

export interface ParseInput {
  /** 旧简历文本 */
  text: string;
  /** 目标语言（影响字段填充偏好） */
  language: "zh" | "en";
}

export async function parseResume(
  ctx: PipeContext,
  input: ParseInput
): Promise<PipelineResult<Resume>> {
  const userContent = `请解析以下简历文本，输出完整 Resume JSON（缺失模块用空数组）：
---
${input.text.slice(0, 12000)}
---
要求：
- 字段参考：basics{name,label,email,phone,location{city},url,summary,profiles[]}, work[]{company,position,startDate,endDate,summary,highlights[]}, education[]{institution,area,studyType,startDate,endDate,score}, skills[]{name,level}, projects[]{name,description,highlights[],keywords[]}, languages[]{language,fluency}
- summary/highlights 等文本字段使用对象形式：{"zh": "中文内容", "en": "英文内容"}，优先填 ${input.language === "zh" ? "zh" : "en"} 字段
- startDate/endDate 用 "YYYY-MM" 格式，仍在职用 "至今"
- 输出 JSON 中不要包含 meta 字段`;

  const result = await jsonPipe(ctx, PROMPTS.parse, userContent, resumeSchema);

  if (result.ok) {
    // 合并进空简历，保证完整结构（显式转换：zod default 的 input 类型干扰了推断）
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
