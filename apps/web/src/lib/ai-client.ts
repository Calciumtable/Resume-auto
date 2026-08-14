"use client";

import type { Resume } from "@resume/schema";
import type { AiClientConfig } from "@/lib/ai-server";

/**
 * 客户端 AI 调用封装
 * config（apiKey 等）由前端传入 —— MVP 方案，生产应迁移到服务端。
 */
function readConfig(): AiClientConfig {
  try {
    const raw = localStorage.getItem("resume-ai-config");
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { state?: Partial<AiClientConfig> };
    const state = parsed.state ?? {};
    return {
      provider: state.provider || "auto",
      apiKey: state.apiKey || "",
      model: state.model || "",
      baseUrl: state.baseUrl || "",
    };
  } catch {
    return {};
  }
}

async function post<T>(action: string, payload: Record<string, unknown>): Promise<T> {
  const res = await fetch(`/api/ai/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, config: readConfig() }),
  });
  return (await res.json()) as T;
}

export interface AiError {
  ok: false;
  error: string;
  raw?: string;
}

export type ParseResult = { ok: true; data: Resume } | AiError;
export type GenerateResult = ParseResult;
export type TranslateResult = ParseResult;

export interface TailorData {
  matchedKeywords: string[];
  suggestedSummary?: { zh?: string; en?: string } | string;
  suggestedHighlights: Array<{ zh?: string; en?: string } | string>;
  suggestedSkills: Array<{ name: string; level?: string }>;
}
export type TailorResult = { ok: true; data: TailorData } | AiError;

export interface PolishData {
  items: string[];
}
export type PolishResult = { ok: true; data: PolishData } | AiError;

export const ai = {
  parse: (text: string, language: "zh" | "en") =>
    post<ParseResult>("parse", { text, language }),
  generate: (points: string, language: "zh" | "en") =>
    post<GenerateResult>("generate", { points, language }),
  tailor: (resume: Resume, jd: string, language: "zh" | "en") =>
    post<TailorResult>("tailor", { resume, jd, language }),
  polish: (items: string[], context?: string) =>
    post<PolishResult>("polish", { items, context }),
  translate: (resume: Resume, targetLang: "zh" | "en") =>
    post<TranslateResult>("translate", { resume, targetLang }),
};
