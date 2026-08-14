/**
 * 管道公共工具 —— 统一的「调用 LLM → 解析 JSON → Zod 校验 → 重试」模式
 */

import type { ZodType } from "zod";
import { PARSE_SYSTEM, POLISH_SYSTEM, TAILOR_SYSTEM, TRANSLATE_SYSTEM, GENERATE_SYSTEM } from "./prompts";
import type { ChatMessage, LLMProvider, PipelineResult } from "./types";
import { fail, ok, parseJsonLoose, sanitizeForSchema } from "./types";

export const MAX_RETRIES = 2;

export interface PipeContext {
  provider: LLMProvider;
}

/** 统一的带重试的 JSON 管道 */
export async function jsonPipe<T>(
  ctx: PipeContext,
  system: string,
  userContent: string,
  schema: ZodType<T>,
  opts: { temperature?: number } = {}
): Promise<PipelineResult<T>> {
  const messages: ChatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: userContent },
  ];

  let lastError = "";
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const raw = await ctx.provider.chat(messages, { json: true, temperature: opts.temperature ?? 0.4 });
      const parsed = parseJsonLoose(raw);
      const cleaned = sanitizeForSchema(parsed);
      const result = schema.safeParse(cleaned);
      if (result.success) {
        return ok(result.data);
      }
      lastError = `JSON 校验失败: ${result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`;
      // 重试时把错误反馈给模型
      if (attempt < MAX_RETRIES) {
        messages.push({
          role: "assistant",
          content: raw,
        });
        messages.push({
          role: "user",
          content: `你上次的输出不符合要求：${lastError}。请严格按要求的 JSON 结构重新输出，不要包含额外文字。`,
        });
      }
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      if (attempt < MAX_RETRIES) {
        messages.push({
          role: "user",
          content: `调用出错：${lastError}。请重新生成一次 JSON 输出。`,
        });
      }
    }
  }
  return fail<T>(`AI 调用失败（已重试 ${MAX_RETRIES} 次）：${lastError}`);
}

/** 需要用户提供 key 时返回的错误信息 */
export const NO_KEY_ERROR =
  "未配置 API Key。请在「AI 设置」中填写 DeepSeek/OpenAI 的 Key，或使用 Mock 模式体验流程。";

export function requireKey(ctx: PipeContext): boolean {
  return ctx.provider.name !== "mock";
}

export const PROMPTS = {
  parse: PARSE_SYSTEM,
  polish: POLISH_SYSTEM,
  tailor: TAILOR_SYSTEM,
  translate: TRANSLATE_SYSTEM,
  generate: GENERATE_SYSTEM,
};
