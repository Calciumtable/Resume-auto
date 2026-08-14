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

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "basics", label: "基本信息" },
  { id: "work", label: "工作经历" },
  { id: "education", label: "教育经历" },
  { id: "skills", label: "专业技能" },
  { id: "projects", label: "项目经历" },
  { id: "ai", label: "✨ AI 助手" },
];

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
    <div className="h-screen flex flex-col">
      {/* 顶部工具栏 */}
      <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-bold text-slate-800">Resume Auto</h1>
          <span className="text-[11px] text-slate-400 hidden sm:inline">自动简历生成器</span>
        </div>

        <div className="flex items-center gap-2">
          {/* 语言切换 */}
          <div className="flex rounded-md border border-slate-300 overflow-hidden text-xs">
            {(["zh", "en"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={`px-2.5 py-1 ${
                  lang === l ? "bg-slate-800 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {l === "zh" ? "中" : "EN"}
              </button>
            ))}
          </div>

          {/* 模板选择 */}
          <select
            value={resume.meta.template}
            onChange={(e) => setTemplate(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          {/* 完成度 */}
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-slate-500">
            <span className="h-1.5 w-16 rounded-full bg-slate-200 overflow-hidden inline-block">
              <span className="block h-full bg-emerald-500" style={{ width: `${score.percent}%` }} />
            </span>
            {score.percent}%
          </span>

          <button
            onClick={() => {
              if (confirm("确定清空所有简历数据？")) resetResume();
            }}
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
          >
            重置
          </button>

          <button
            onClick={() => {
              if (confirm("加载示例简历将覆盖当前数据，确定？")) importResume(sampleResume());
            }}
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
          >
            示例
          </button>

          <button
            onClick={() => exportJson(resume)}
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
          >
            导出 JSON
          </button>

          <button
            onClick={() => exportPdf(`${resume.basics.name || "resume"}-resume.pdf`)}
            className="rounded-md bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
          >
            导出 PDF
          </button>
        </div>
      </header>

      {/* 主体：左编辑 + 右预览 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧编辑面板 */}
        <aside className="w-[400px] shrink-0 border-r border-slate-200 bg-white flex flex-col">
          <nav className="flex border-b border-slate-200 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
                  activeTab === t.id
                    ? "border-slate-800 text-slate-900"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === "basics" && <BasicsForm />}
            {activeTab === "work" && <WorkForm />}
            {activeTab === "education" && <EducationForm />}
            {activeTab === "skills" && <SkillsForm />}
            {activeTab === "projects" && <ProjectsForm />}
            {activeTab === "ai" && <AiPanel />}
          </div>
        </aside>

        {/* 右侧实时预览 */}
        <main className="flex-1 overflow-auto bg-slate-100 p-6 flex flex-col items-center gap-3">
          <AtsBar resume={resume} />
          <div className="print-area">
            <Template resume={resume} />
          </div>
        </main>
      </div>
    </div>
  );
}
