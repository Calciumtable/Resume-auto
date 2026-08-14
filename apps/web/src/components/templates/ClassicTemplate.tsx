import type { Resume } from "@resume/schema";
import { pickText } from "@resume/schema";
import { Text, Section, DateRange, BulletList } from "./shared";

/**
 * Classic 模板 —— 经典单栏（居中头部），打印风格
 */
export default function ClassicTemplate({ resume }: { resume: Resume }) {
  const lang = resume.meta.language;
  const { basics } = resume;

  return (
    <div className="resume-font bg-white text-slate-900 min-h-full">
      <header className="px-8 pt-8 pb-4 text-center border-b-2 border-slate-800">
        <h1 className="text-3xl font-bold tracking-widest uppercase">{basics.name || "YOUR NAME"}</h1>
        {basics.label && <p className="text-sm text-slate-600 mt-1">{basics.label}</p>}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-500">
          {basics.email && <span>{basics.email}</span>}
          {basics.phone && <span>{basics.phone}</span>}
          {basics.location?.city && <span>{basics.location.city}</span>}
          {basics.url && <span>{basics.url}</span>}
        </div>
      </header>

      <div className="px-8 py-5">
        {basics.summary && pickText(basics.summary, lang) && (
          <Section title={lang === "zh" ? "PROFILE / 简介" : "PROFILE"}>
            <Text value={basics.summary} lang={lang} className="text-[13px] leading-relaxed" />
          </Section>
        )}

        {resume.work.length > 0 && (
          <Section title={lang === "zh" ? "EXPERIENCE / 工作经历" : "EXPERIENCE"}>
            <div className="space-y-3">
              {resume.work.map((w, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="font-semibold text-sm">{w.position}</span>
                      {w.company && <span className="text-sm"> · {w.company}</span>}
                    </div>
                    <DateRange start={w.startDate} end={w.endDate} lang={lang} />
                  </div>
                  <Text value={w.summary} lang={lang} className="block text-[13px] mt-0.5" />
                  <BulletList items={w.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.projects.length > 0 && (
          <Section title={lang === "zh" ? "PROJECTS / 项目" : "PROJECTS"}>
            <div className="space-y-3">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-semibold text-sm">{p.name}</span>
                    <DateRange start={p.startDate} end={p.endDate} lang={lang} />
                  </div>
                  <Text value={p.description} lang={lang} className="block text-[13px] mt-0.5" />
                  <BulletList items={p.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.education.length > 0 && (
          <Section title={lang === "zh" ? "EDUCATION / 教育" : "EDUCATION"}>
            <div className="space-y-2">
              {resume.education.map((e, i) => (
                <div key={i} className="flex justify-between items-baseline">
                  <div>
                    <span className="font-semibold text-sm">{e.institution}</span>
                    {(e.area || e.studyType) && (
                      <span className="text-sm"> · {[e.studyType, e.area].filter(Boolean).join(" · ")}</span>
                    )}
                    {e.score && <span className="text-sm text-slate-600"> · {e.score}</span>}
                  </div>
                  <DateRange start={e.startDate} end={e.endDate} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.skills.length > 0 && (
          <Section title={lang === "zh" ? "SKILLS / 技能" : "SKILLS"}>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {resume.skills.map((s, i) => (
                <span key={i} className="text-[13px]">
                  {s.name}
                  {s.level && <span className="text-slate-600"> · {s.level}</span>}
                </span>
              ))}
            </div>
          </Section>
        )}

        {resume.languages.length > 0 && (
          <Section title={lang === "zh" ? "LANGUAGES / 语言" : "LANGUAGES"}>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {resume.languages.map((l, i) => (
                <span key={i} className="text-[13px]">
                  {l.language}
                  {l.fluency && <span className="text-slate-600"> · {l.fluency}</span>}
                </span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
