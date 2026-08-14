/**
 * 管道 3：润色 —— 逐条优化成就描述（动词开头 + 量化结果）
 */

import { z } from "zod";
import { jsonPipe, PROMPTS, type PipeContext } from "../pipeline";
import type { PipelineResult } from "../types";

export interface PolishInput {
  /** 需要润色的条目（当前语言文本） */
  items: string[];
  /** 上下文：所属公司/职位/项目，帮助模型理解 */
  context?: string;
}

const polishOutputSchema = z.object({
  items: z.array(z.string()),
});

export type PolishOutput = z.infer<typeof polishOutputSchema>;

export async function polishHighlights(
  ctx: PipeContext,
  input: PolishInput
): Promise<PipelineResult<PolishOutput>> {
  if (input.items.length === 0) {
    return { ok: false, error: "没有可润色的条目" };
  }
  const userContent = `请润色以下成就条目：
${input.context ? `背景：${input.context}\n` : ""}
${input.items.map((item, i) => `${i + 1}. ${item}`).join("\n")}
---
输出 JSON：{"items": ["润色后的条目 1", ...]}，数量与输入一致，顺序一致。`;

  return jsonPipe(ctx, PROMPTS.polish, userContent, polishOutputSchema);
}
