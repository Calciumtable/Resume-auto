/**
 * Anthropic Claude Provider —— Messages API（非 OpenAI 兼容，单独实现）
 * 鉴权：x-api-key + anthropic-version 头；system 为顶层参数。
 */

import type { ChatMessage, ChatOptions, LLMProvider, ProviderConfig } from "../types";

export function claudeProvider(config: ProviderConfig): LLMProvider {
  const baseUrl = (config.baseUrl || "https://api.anthropic.com").replace(/\/+$/, "");
  const model = config.model || "claude-haiku-4-5";

  return {
    name: "claude",
    async chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<string> {
      if (!config.apiKey) {
        throw new Error("[claude] 缺少 API Key");
      }

      // system 消息提取为顶层参数；其余保持 user/assistant 交替
      const systemParts = messages.filter((m) => m.role === "system").map((m) => m.content);
      if (options.json) {
        systemParts.push("IMPORTANT: Respond with valid JSON only. No markdown fences, no extra text.");
      }
      const chatMessages = messages
        .filter((m) => m.role !== "system")
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

      const res = await fetch(`${baseUrl}/v1/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": config.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: options.maxTokens ?? 4000,
          temperature: options.temperature ?? 0.4,
          ...(systemParts.length > 0 ? { system: systemParts.join("\n\n") } : {}),
          messages: chatMessages,
        }),
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`[claude] HTTP ${res.status}: ${detail.slice(0, 300)}`);
      }

      const data = (await res.json()) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      const text = data.content
        ?.filter((b) => b.type === "text")
        .map((b) => b.text ?? "")
        .join("");
      if (!text) {
        throw new Error("[claude] 响应中没有 content");
      }
      return text;
    },
  };
}
