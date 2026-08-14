import { createProvider, type ProviderKind } from "@resume/ai";
import type { PipeContext } from "@resume/ai";

/**
 * 服务端：根据客户端传来的 AI 配置创建 Provider
 * 说明：MVP 阶段 API Key 由前端传入（localStorage），生产环境应改为
 * 服务端环境变量 + 用户体系，避免 Key 走客户端。
 */
export interface AiClientConfig {
  provider?: string;
  apiKey?: string;
  model?: string;
  baseUrl?: string;
}

export function createPipeContext(config: AiClientConfig): PipeContext {
  const provider = createProvider({
    kind: (config.provider as ProviderKind) ?? "auto",
    apiKey: config.apiKey,
    model: config.model,
    baseUrl: config.baseUrl,
  });
  return { provider };
}
