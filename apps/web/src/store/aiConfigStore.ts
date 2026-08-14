"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ProviderKind =
  | "auto"
  | "deepseek"
  | "openai"
  | "qwen"
  | "moonshot"
  | "zhipu"
  | "claude"
  | "ollama"
  | "custom"
  | "mock";

interface AiConfigState {
  provider: ProviderKind;
  apiKey: string;
  model: string;
  /** 自定义 OpenAI 兼容端点地址（provider = custom 时使用） */
  baseUrl: string;
  setProvider: (p: ProviderKind) => void;
  setApiKey: (k: string) => void;
  setModel: (m: string) => void;
  setBaseUrl: (u: string) => void;
}

export const useAiConfigStore = create<AiConfigState>()(
  persist(
    (set) => ({
      provider: "auto",
      apiKey: "",
      model: "",
      baseUrl: "",
      setProvider: (provider) => set({ provider }),
      setApiKey: (apiKey) => set({ apiKey }),
      setModel: (model) => set({ model }),
      setBaseUrl: (baseUrl) => set({ baseUrl }),
    }),
    {
      name: "resume-ai-config",
      version: 1,
    }
  )
);
