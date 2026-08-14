/**
 * Provider 工厂 —— 根据配置创建 Provider
 * 无 API Key 时自动降级为 Mock，保证开发/演示可用。
 */

import type { LLMProvider, ProviderConfig } from "../types";
import { deepseekProvider, openaiProvider, qwenProvider, ollamaProvider } from "./openai-compatible";
import { mockProvider } from "./mock";

export type ProviderKind = "deepseek" | "openai" | "qwen" | "ollama" | "mock" | "auto";

export interface ProviderFactoryConfig extends ProviderConfig {
  /** 指定厂商；auto 表示有 key 用 deepseek，无 key 用 mock */
  kind?: ProviderKind;
}

export function createProvider(config: ProviderFactoryConfig): LLMProvider {
  const kind = config.kind ?? "auto";

  if (kind === "auto") {
    return config.apiKey ? deepseekProvider(config) : mockProvider;
  }
  if (kind === "mock") return mockProvider;
  if (!config.apiKey && kind !== "ollama") {
    // 明确指定了厂商但没 key → 提示（ollama 本地模型不需要 key）
    return mockProvider;
  }
  switch (kind) {
    case "deepseek":
      return deepseekProvider(config);
    case "openai":
      return openaiProvider(config);
    case "qwen":
      return qwenProvider(config);
    case "ollama":
      return ollamaProvider(config);
    default:
      return mockProvider;
  }
}

export type { LLMProvider };
export { mockProvider };
