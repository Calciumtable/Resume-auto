"use client";

import { useState } from "react";
import type { Resume, LocalizedText } from "@resume/schema";
import { pickText } from "@resume/schema";
import { useResumeStore } from "@/store/resumeStore";
import { useAiConfigStore, type ProviderKind } from "@/store/aiConfigStore";
import { ai, type TailorData } from "@/lib/ai-client";

/* ---------- 通用 UI 小件 ---------- */

function Spinner() {
  return <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-slate-400 border-t-transparent align-middle" />;
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-600">
      {msg}
    </div>
  );
}

function AiSection({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        {desc && <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{desc}</p>}
      </div>
      {children}
    </section>
  );
}

/* ---------- 1. 粘贴解析 ---------- */

function ParseSection() {
  const resume = useResumeStore((s) => s.resume);
  const importResume = useResumeStore((s) => s.importResume);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Resume | null>(null);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await ai.parse(text, resume.meta.language);
      if (r.ok) {
        setResult(r.data);
      } else {
        setError(r.error);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const apply = () => {
    if (!result) return;
    if (confirm("应用解析结果将替换当前简历数据，确定？")) {
      importResume(result);
      setResult(null);
    }
  };

  return (
    <AiSection title="粘贴旧简历解析" desc="粘贴现有简历（文字/HTML 均可），AI 提取为结构化数据">
      <textarea
        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-2 text-xs transition-all hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"张三\n前端工程师 | 138-0000-0000 | zhangsan@example.com\n\n2021-06 至今 某某科技 高级前端工程师\n- 主导订单系统重构，性能提升 40%..."}
      />
      <button
        onClick={run}
        disabled={loading || !text.trim()}
        className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:hover:from-indigo-600 disabled:hover:to-violet-600"
      >
        {loading ? <Spinner /> : "解析简历"}
      </button>
      {error && <ErrorBox msg={error} />}
      {result && (
        <div className="space-y-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-[11px] font-medium text-emerald-700">
            解析完成：{result.basics.name || "未识别姓名"} · 工作 {result.work.length} 段 · 教育 {result.education.length} 段 · 技能 {result.skills.length} 项
          </p>
          <button onClick={apply} className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500">
            应用到简历（替换）
          </button>
        </div>
      )}
    </AiSection>
  );
}

/* ---------- 2. 要点生成 ---------- */

function GenerateSection() {
  const resume = useResumeStore((s) => s.resume);
  const importResume = useResumeStore((s) => s.importResume);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Resume | null>(null);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await ai.generate(text, resume.meta.language);
      if (r.ok) setResult(r.data);
      else setError(r.error);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const apply = () => {
    if (!result) return;
    if (confirm("应用生成结果将替换当前简历数据，确定？")) {
      importResume(result);
      setResult(null);
    }
  };

  return (
    <AiSection title="要点生成" desc="用自然语言描述你的经历，AI 组织成完整简历">
      <textarea
        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-2 text-xs transition-all hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"我叫张三，前端工程师，5 年经验，擅长 React 和 TypeScript。\n2021 年至今在某电商公司做高级前端，主导过订单系统重构…"}
      />
      <button
        onClick={run}
        disabled={loading || !text.trim()}
        className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:hover:from-indigo-600 disabled:hover:to-violet-600"
      >
        {loading ? <Spinner /> : "生成简历"}
      </button>
      {error && <ErrorBox msg={error} />}
      {result && (
        <div className="space-y-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-[11px] font-medium text-emerald-700">
            生成完成：{result.basics.name || "未命名"} · 工作 {result.work.length} 段 · 技能 {result.skills.length} 项
          </p>
          <button onClick={apply} className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500">
            应用到简历（替换）
          </button>
        </div>
      )}
    </AiSection>
  );
}

/* ---------- 3. JD 定制 ---------- */

function TailorSection() {
  const resume = useResumeStore((s) => s.resume);
  const importResume = useResumeStore((s) => s.importResume);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TailorData | null>(null);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await ai.tailor(resume, jd, resume.meta.language);
      if (r.ok) setResult(r.data);
      else setError(r.error);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const apply = () => {
    if (!result) return;
    const lang = resume.meta.language;
    const next: Resume = structuredClone(resume);

    // 1) summary：只覆盖当前语言
    if (result.suggestedSummary) {
      const v = result.suggestedSummary;
      const str = typeof v === "string" ? v : v[lang] ?? v.zh ?? v.en ?? "";
      if (str) next.basics.summary = { ...next.basics.summary, [lang]: str };
    }
    // 2) 第一条工作经历的 highlights：覆盖当前语言
    if (result.suggestedHighlights.length > 0 && next.work.length > 0) {
      next.work[0].highlights = result.suggestedHighlights.map((h) => {
        const str = typeof h === "string" ? h : h[lang] ?? h.zh ?? h.en ?? "";
        return { ...(next.work[0].highlights?.[0] ?? {}), [lang]: str } as LocalizedText;
      });
    }
    // 3) skills：合并去重
    for (const s of result.suggestedSkills) {
      if (!next.skills.some((x) => x.name === s.name)) {
        next.skills.push({ name: s.name, level: s.level ?? "" });
      }
    }
    next.meta.hasAiGenerated = true;
    importResume(next);
    setResult(null);
  };

  return (
    <AiSection title="JD 岗位定制" desc="粘贴目标岗位 JD，AI 优化简历关键词与亮点">
      <textarea
        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-2 text-xs transition-all hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
        rows={5}
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        placeholder={"岗位职责：\n- 负责核心业务的前端架构与开发…\n任职要求：\n- 精通 React、TypeScript…"}
      />
      <button
        onClick={run}
        disabled={loading || !jd.trim()}
        className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:hover:from-indigo-600 disabled:hover:to-violet-600"
      >
        {loading ? <Spinner /> : "分析 JD 并优化"}
      </button>
      {error && <ErrorBox msg={error} />}
      {result && (
        <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <div>
            <p className="text-[11px] font-semibold text-emerald-700 mb-1">匹配关键词</p>
            <div className="flex flex-wrap gap-1">
              {result.matchedKeywords.map((k) => (
                <span key={k} className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-800">{k}</span>
              ))}
            </div>
          </div>
          {result.suggestedSummary && (
            <div>
              <p className="text-[11px] font-semibold text-emerald-700 mb-1">优化后简介</p>
              <p className="text-[11px] text-slate-700 bg-white rounded px-2 py-1">
                {typeof result.suggestedSummary === "string"
                  ? result.suggestedSummary
                  : result.suggestedSummary.zh ?? result.suggestedSummary.en}
              </p>
            </div>
          )}
          {result.suggestedHighlights.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-emerald-700 mb-1">优化后亮点（应用到第一段工作经历）</p>
              <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                {result.suggestedHighlights.map((h, i) => (
                  <li key={i}>{typeof h === "string" ? h : h.zh ?? h.en}</li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={apply} className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500">
            应用到简历
          </button>
        </div>
      )}
    </AiSection>
  );
}

/* ---------- 4. 润色 + 翻译 ---------- */

function PolishSection() {
  const resume = useResumeStore((s) => s.resume);
  const importResume = useResumeStore((s) => s.importResume);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<string[] | null>(null);

  // 收集所有 highlights（work + projects）的当前语言文本
  const collect = () => {
    const lang = resume.meta.language;
    const items: string[] = [];
    for (const w of resume.work) {
      for (const h of w.highlights ?? []) {
        const t = pickText(h, lang);
        if (t) items.push(t);
      }
    }
    for (const p of resume.projects) {
      for (const h of p.highlights ?? []) {
        const t = pickText(h, lang);
        if (t) items.push(t);
      }
    }
    return items;
  };

  const run = async () => {
    const items = collect();
    if (items.length === 0) {
      setError("当前简历没有可润色的亮点条目，请先在表单中填写工作/项目经历");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const r = await ai.polish(items);
      if (r.ok) setResult(r.data.items);
      else setError(r.error);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const apply = () => {
    if (!result) return;
    const lang = resume.meta.language;
    const next: Resume = structuredClone(resume);
    let idx = 0;
    for (const w of next.work) {
      w.highlights = (w.highlights ?? []).map((h) => {
        if (idx >= result.length) return h;
        const orig = pickText(h, lang);
        if (!orig) return h;
        const polished = result[idx];
        idx++;
        return { ...h, [lang]: polished } as LocalizedText;
      });
    }
    for (const p of next.projects) {
      p.highlights = (p.highlights ?? []).map((h) => {
        if (idx >= result.length) return h;
        const orig = pickText(h, lang);
        if (!orig) return h;
        const polished = result[idx];
        idx++;
        return { ...h, [lang]: polished } as LocalizedText;
      });
    }
    next.meta.hasAiGenerated = true;
    importResume(next);
    setResult(null);
  };

  const count = collect().length;

  return (
    <AiSection title="AI 润色亮点" desc="批量优化所有工作/项目的成就描述（动词开头 + 量化）">
      <p className="text-[11px] text-slate-500">当前可润色条目：{count} 条</p>
      <button
        onClick={run}
        disabled={loading || count === 0}
        className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:hover:from-indigo-600 disabled:hover:to-violet-600"
      >
        {loading ? <Spinner /> : "润色全部亮点"}
      </button>
      {error && <ErrorBox msg={error} />}
      {result && (
        <div className="space-y-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-[11px] font-medium text-emerald-700">润色完成 {result.length} 条</p>
          <button onClick={apply} className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500">
            应用润色结果
          </button>
        </div>
      )}
    </AiSection>
  );
}

function TranslateSection() {
  const resume = useResumeStore((s) => s.resume);
  const importResume = useResumeStore((s) => s.importResume);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const target = resume.meta.language === "zh" ? "en" : "zh";

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await ai.translate(resume, target);
      if (r.ok) {
        importResume(r.data);
      } else {
        setError(r.error);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AiSection title="双语互译" desc={`为简历补充 ${target === "zh" ? "中文" : "英文"} 版本（保留原文）`}>
      <button
        onClick={run}
        disabled={loading}
        className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:hover:from-indigo-600 disabled:hover:to-violet-600"
      >
        {loading ? <Spinner /> : `翻译为${target === "zh" ? "中文" : "英文"}`}
      </button>
      {error && <ErrorBox msg={error} />}
      <p className="text-[11px] text-slate-400">
        翻译后可在顶部切换 中/EN 查看不同语言版本。
      </p>
    </AiSection>
  );
}

/* ---------- AI 设置 ---------- */

/** 各厂商的模型输入框占位提示 */
const modelPlaceholders: Partial<Record<ProviderKind, string>> = {
  deepseek: "deepseek-chat",
  openai: "gpt-4o-mini",
  qwen: "qwen-plus",
  moonshot: "moonshot-v1-8k / kimi-k2-0711-preview",
  zhipu: "glm-4-flash / glm-4-air",
  claude: "claude-haiku-4-5 / claude-sonnet-4-5",
  ollama: "qwen2.5:7b",
  custom: "填端点支持的模型名",
};

function AiSettings() {
  const { provider, apiKey, model, baseUrl, setProvider, setApiKey, setModel, setBaseUrl } = useAiConfigStore();
  const [open, setOpen] = useState(false);

  const needsKey = provider !== "mock" && provider !== "ollama" && provider !== "auto";
  const settingsInput =
    "mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
      >
        {open ? "▾" : "▸"} AI 设置 {provider !== "auto" && <span className="text-slate-400">· {provider}</span>}
      </button>
      {open && (
        <div className="mt-2.5 space-y-2.5">
          <label className="block text-[11px] font-medium text-slate-500">
            模型服务商
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as typeof provider)}
              className={settingsInput}
            >
              <option value="auto">自动（有 Key 用 DeepSeek，无 Key 用 Mock）</option>
              <option value="deepseek">DeepSeek（推荐，中文好且便宜）</option>
              <option value="moonshot">Kimi（Moonshot，月之暗面）</option>
              <option value="zhipu">智谱 GLM（glm-4-flash 免费）</option>
              <option value="claude">Claude（Anthropic）</option>
              <option value="openai">OpenAI</option>
              <option value="qwen">通义千问</option>
              <option value="custom">自定义（OpenAI 兼容端点：OpenRouter / 硅基流动…）</option>
              <option value="ollama">本地 Ollama（无需 Key）</option>
              <option value="mock">Mock（演示数据，不调 API）</option>
            </select>
          </label>
          {provider === "custom" && (
            <label className="block text-[11px] font-medium text-slate-500">
              API 地址（Base URL，必填）
              <input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://openrouter.ai/api/v1"
                className={settingsInput}
              />
            </label>
          )}
          {needsKey && (
            <label className="block text-[11px] font-medium text-slate-500">
              API Key{provider === "custom" && "（私有端点可留空）"}
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className={settingsInput}
              />
            </label>
          )}
          {provider !== "mock" && provider !== "auto" && (
            <label className="block text-[11px] font-medium text-slate-500">
              模型（留空用默认）
              <input
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={modelPlaceholders[provider] ?? ""}
                className={settingsInput}
              />
            </label>
          )}
          <p className="text-[10px] leading-relaxed text-slate-400">
            Key 仅保存在本地浏览器，用于请求时转发到模型服务商。
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- 面板主体 ---------- */

export default function AiPanel() {
  return (
    <div className="space-y-4">
      <ParseSection />
      <GenerateSection />
      <TailorSection />
      <PolishSection />
      <TranslateSection />
      <AiSettings />
    </div>
  );
}
