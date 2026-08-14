"use client";

import { useState } from "react";
import { useResumeStore } from "@/store/resumeStore";
import { completionScore } from "@resume/schema";
import { getTemplate, templates } from "@/components/templates";
import { exportPdf } from "@/lib/exportPdf";
import { exportJson } from "@/lib/exportJson";
import { sampleResume } from "@/lib/sample";
import { BasicsForm, WorkForm, EducationForm, SkillsForm, ProjectsForm } from "./forms";
import AiPanel from "./AiPanel";
import AtsBar from "@/components/ats/AtsBar";

type TabId = "basics" | "work" | "education" | "skills" | "projects" | "ai";

const Icon = {
  basics: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5">
      <circle cx="10" cy="6.5" r="3" />
      <path d="M4 16.5c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5" strokeLinecap="round" />
    </svg>
  ),
  work: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5">
      <rect x="3" y="6" width="14" height="10" rx="2" />
      <path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3h3A1.5 1.5 0 0 1 13 4.5V6" strokeLinecap="round" />
    </svg>
  ),
  education: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5">
      <path d="M2.5 7.5 10 4l7.5 3.5L10 11 2.5 7.5Z" strokeLinejoin="round" />
      <path d="M5.5 9.5V13c0 1 2 2.2 4.5 2.2S14.5 14 14.5 13V9.5" strokeLinecap="round" />
    </svg>
  ),
  skills: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5">
      <path d="M11 3 5 11h4l-1 6 6-8h-4l1-6Z" strokeLinejoin="round" />
    </svg>
  ),
  projects: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5">
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h3L9 7h6.5A1.5 1.5 0 0 1 17 8.5v6A1.5 1.5 0 0 1 15.5 16h-11A1.5 1.5 0 0 1 3 14.5v-8Z" strokeLinejoin="round" />
    </svg>
  ),
  ai: (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5">
      <path d="M10 3l1.2 3.6L15 7.8l-3.8 1.2L10 12.6 8.8 9 5 7.8l3.8-1.2L10 3Z" strokeLinejoin="round" />
      <path d="M15.5 12l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" strokeLinejoin="round" />
    </svg>
  ),
};

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "basics", label: "基本信息" },
  { id: "work", label: "工作经历" },
  { id: "education", label: "教育经历" },
  { id: "skills", label: "专业技能" },
  { id: "projects", label: "项目经历" },
  { id: "ai", label: "AI 助手" },
];

const ghostBtn =
  "rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900";

export default function EditorPage() {
  const resume = useResumeStore((s) => s.resume);
  const setTemplate = useResumeStore((s) => s.setTemplate);
  const setLanguage = useResumeStore((s) => s.setLanguage);
  const resetResume = useResumeStore((s) => s.resetResume);
  const importResume = useResumeStore((s) => s.importResume);
  const [activeTab, setActiveTab] = useState<TabId>("basics");

  const lang = resume.meta.language;
  const Template = getTemplate(resume.meta.template).component;
  const score = completionScore(resume);

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      {/* 顶部工具栏 */}
      <header className="z-10 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 py-2 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-[13px] font-bold text-white shadow-sm">
            简
          </span>
          <div className="leading-tight">
            <h1 className="text-sm font-semibold tracking-tight text-slate-900">Resume Auto</h1>
            <p className="text-[10px] text-slate-400 hidden sm:block">AI 驱动的中英双语简历生成器</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 语言切换 */}
          <div className="flex rounded-full bg-slate-100 p-0.5 text-xs font-medium">
            {(["zh", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  lang === l ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {l === "zh" ? "中文" : "EN"}
              </button>
            ))}
          </div>

          {/* 模板选择 */}
          <select
            value={resume.meta.template}
            onChange={(e) => setTemplate(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          {/* 完成度 */}
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <span className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200 inline-block">
              <span
                className={`block h-full rounded-full transition-all ${
                  score.percent >= 80 ? "bg-emerald-500" : score.percent >= 50 ? "bg-indigo-500" : "bg-amber-500"
                }`}
                style={{ width: `${score.percent}%` }}
              />
            </span>
            完成度 {score.percent}%
          </span>

          <span className="mx-0.5 hidden h-5 w-px bg-slate-200 lg:block" />

          <button
            onClick={() => {
              if (confirm("确定清空所有简历数据？")) resetResume();
            }}
            className={ghostBtn}
          >
            重置
          </button>

          <button
            onClick={() => {
              if (confirm("加载示例简历将覆盖当前数据，确定？")) importResume(sampleResume());
            }}
            className={ghostBtn}
          >
            示例
          </button>

          <button onClick={() => exportJson(resume)} className={`${ghostBtn} hidden sm:block`}>
            JSON
          </button>

          <button
            onClick={() => exportPdf(`${resume.basics.name || "resume"}-resume.pdf`)}
            className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-indigo-500 hover:to-violet-500 hover:shadow"
          >
            导出 PDF
          </button>
        </div>
      </header>

      {/* 主体：左编辑 + 右预览 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧编辑面板 */}
        <aside className="flex w-[420px] shrink-0 flex-col border-r border-slate-200/80 bg-white">
          <nav className="grid grid-cols-3 gap-1.5 p-3 pb-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-all ${
                  activeTab === t.id
                    ? t.id === "ai"
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                      : "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                {Icon[t.id]}
                {t.label}
              </button>
            ))}
          </nav>
          <div className="flex-1 overflow-y-auto px-4 pb-6 pt-2">
            {activeTab === "basics" && <BasicsForm />}
            {activeTab === "work" && <WorkForm />}
            {activeTab === "education" && <EducationForm />}
            {activeTab === "skills" && <SkillsForm />}
            {activeTab === "projects" && <ProjectsForm />}
            {activeTab === "ai" && <AiPanel />}
          </div>
        </aside>

        {/* 右侧实时预览 */}
        <main className="preview-canvas flex flex-1 flex-col items-center gap-3 overflow-auto p-6">
          <AtsBar resume={resume} />
          <div className="print-area">
            <Template resume={resume} />
          </div>
        </main>
      </div>
    </div>
  );
}
