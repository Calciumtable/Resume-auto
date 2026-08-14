/**
 * LLM 抽象层 —— 可插拔 Provider
 *
 * 统一 chat 接口，Provider 可切换：DeepSeek / OpenAI / 通义 / Kimi / 智谱 / Claude / 自定义端点 / Mock。
 * 所有管道只依赖该接口，不关心具体厂商。
 */

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  /** 要求模型输出 JSON（厂商 JSON mode） */
  json?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export interface LLMProvider {
  readonly name: string;
  /** 发起一次对话，返回完整文本（非流式） */
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
}

/** Provider 连接配置 */
export interface ProviderConfig {
  /** API Key；为空时自动降级为 Mock */
  apiKey?: string;
  /** API 地址，默认取厂商默认 */
  baseUrl?: string;
  /** 模型名 */
  model?: string;
}

export type PipelineResult<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
      /** LLM 原始输出（调试用） */
      raw?: string;
    };

export function ok<T>(data: T): PipelineResult<T> {
  return { ok: true, data };
}

export function fail<T>(error: string, raw?: string): PipelineResult<T> {
  return { ok: false, error, raw };
}

/** 递归删除 JSON 中的 null/空串，提升 AI 输出通过 Zod 校验的概率 */
export function sanitizeForSchema(value: unknown): unknown {
  if (value === null || value === undefined) return undefined;
  if (Array.isArray(value)) {
    const cleaned = value.map(sanitizeForSchema).filter((v) => v !== undefined);
    return cleaned;
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const cleaned = sanitizeForSchema(v);
      if (cleaned !== undefined) out[k] = cleaned;
    }
    return out;
  }
  return value;
}

/** 安全 JSON.parse：容忍 markdown 代码块包裹 */
export function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  // 去掉 ```json ... ``` 包裹
  const fence = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  const candidate = fence ? fence[1] : trimmed;
  // 截取第一个 { 到最后一个 }
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return JSON.parse(candidate.slice(start, end + 1));
  }
  return JSON.parse(candidate);
}
