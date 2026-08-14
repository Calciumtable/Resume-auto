"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ProviderKind = "auto" | "deepseek" | "openai" | "qwen" | "ollama" | "mock";

interface AiConfigState {
  provider: ProviderKind;
  apiKey: string;
  model: string;
  setProvider: (p: ProviderKind) => void;
  setApiKey: (k: string) => void;
  setModel: (m: string) => void;
}

export const useAiConfigStore = create<AiConfigState>()(
  persist(
    (set) => ({
      provider: "auto",
      apiKey: "",
      model: "",
      setProvider: (provider) => set({ provider }),
      setApiKey: (apiKey) => set({ apiKey }),
      setModel: (model) => set({ model }),
    }),
    {
      name: "resume-ai-config",
      version: 1,
    }
  )
);
