/**
 * OpenAI 兼容 Provider —— 覆盖 DeepSeek / OpenAI / 通义千问 / Kimi / 智谱 等
 * 这些厂商均实现 OpenAI 的 /chat/completions 接口。
 */

import type { ChatMessage, ChatOptions, LLMProvider, ProviderConfig } from "../types";

export interface OpenAiCompatibleConfig extends ProviderConfig {
  /** 厂商名（用于错误信息） */
  name: string;
  /** 默认 API 地址 */
  defaultBaseUrl: string;
  /** 默认模型名 */
  defaultModel: string;
  /** 是否支持 JSON mode */
  supportsJsonMode?: boolean;
}

export function createOpenAiCompatibleProvider(config: OpenAiCompatibleConfig): LLMProvider {
  const baseUrl = (config.baseUrl || config.defaultBaseUrl).replace(/\/+$/, "");
  const model = config.model || config.defaultModel;
  const supportsJsonMode = config.supportsJsonMode ?? true;

  return {
    name: config.name,
    async chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<string> {
      if (!baseUrl) {
        throw new Error(`[${config.name}] 缺少 API 地址（baseUrl）`);
      }
      if (!config.apiKey) {
        throw new Error(`[${config.name}] 缺少 API Key`);
      }

      const body: Record<string, unknown> = {
        model,
        messages,
        temperature: options.temperature ?? 0.4,
        max_tokens: options.maxTokens ?? 4000,
        stream: false,
      };

      if (options.json && supportsJsonMode) {
        body.response_format = { type: "json_object" };
      }

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`[${config.name}] HTTP ${res.status}: ${detail.slice(0, 300)}`);
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error(`[${config.name}] 响应中没有 content`);
      }
      return content;
    },
  };
}

/** DeepSeek（中文能力强、价格低，默认首选） */
export const deepseekProvider = (config: ProviderConfig) =>
  createOpenAiCompatibleProvider({
    ...config,
    name: "deepseek",
    defaultBaseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
  });

/** OpenAI */
export const openaiProvider = (config: ProviderConfig) =>
  createOpenAiCompatibleProvider({
    ...config,
    name: "openai",
    defaultBaseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
  });

/** 通义千问 */
export const qwenProvider = (config: ProviderConfig) =>
  createOpenAiCompatibleProvider({
    ...config,
    name: "qwen",
    defaultBaseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    defaultModel: "qwen-plus",
  });

/** 本地 Ollama（无 key，本地模型） */
export const ollamaProvider = (config: ProviderConfig) =>
  createOpenAiCompatibleProvider({
    ...config,
    name: "ollama",
    defaultBaseUrl: "http://localhost:11434/v1",
    defaultModel: "qwen2.5:7b",
    supportsJsonMode: false,
  });

/** Kimi（Moonshot AI，月之暗面） */
export const moonshotProvider = (config: ProviderConfig) =>
  createOpenAiCompatibleProvider({
    ...config,
    name: "kimi",
    defaultBaseUrl: "https://api.moonshot.cn/v1",
    defaultModel: "moonshot-v1-8k",
  });

/** 智谱 GLM（glm-4-flash 有免费额度） */
export const zhipuProvider = (config: ProviderConfig) =>
  createOpenAiCompatibleProvider({
    ...config,
    name: "zhipu",
    defaultBaseUrl: "https://open.bigmodel.cn/api/paas/v4",
    defaultModel: "glm-4-flash",
  });

/**
 * 自定义 OpenAI 兼容端点 —— 覆盖 OpenRouter / 硅基流动 / 千帆 / vLLM 等
 * 必须提供 baseUrl（前端自定义配置时必填）
 */
export const customProvider = (config: ProviderConfig) =>
  createOpenAiCompatibleProvider({
    ...config,
    name: "custom",
    defaultBaseUrl: config.baseUrl || "",
    defaultModel: config.model || "",
  });
