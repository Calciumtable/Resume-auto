import type { Resume } from "@resume/schema";
import { pickText } from "@resume/schema";
import { Text, Section, DateRange, BulletList } from "./shared";

/**
 * Classic 模板 —— 经典单栏（居中衬线头部），打印风格
 */
export default function ClassicTemplate({ resume }: { resume: Resume }) {
  const lang = resume.meta.language;
  const { basics } = resume;

  return (
    <div className="resume-font min-h-full bg-white text-slate-900">
      <header className="px-10 pb-6 pt-10 text-center">
        <h1 className="font-serif text-[30px] font-bold uppercase tracking-[0.2em] text-slate-900">
          {basics.name || "YOUR NAME"}
        </h1>
        {basics.label && (
          <p className="mt-2 text-sm uppercase tracking-[0.25em] text-slate-500">{basics.label}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {[basics.email, basics.phone, basics.location?.city, basics.url]
            .filter(Boolean)
            .map((item, i) => (
              <span key={i} className="flex items-center gap-3">
                {i > 0 && <span className="text-slate-300">·</span>}
                {item}
              </span>
            ))}
        </div>
        {/* 双线分隔 */}
        <div className="mx-auto mt-6 border-t-2 border-slate-800" />
        <div className="mx-auto mt-[3px] border-t border-slate-300" />
      </header>

      <div className="px-10 pb-8 pt-2">
        {basics.summary && pickText(basics.summary, lang) && (
          <Section title={lang === "zh" ? "PROFILE / 简介" : "PROFILE"}>
            <Text value={basics.summary} lang={lang} className="text-[13px] leading-relaxed text-slate-700" />
          </Section>
        )}

        {resume.work.length > 0 && (
          <Section title={lang === "zh" ? "EXPERIENCE / 工作经历" : "EXPERIENCE"}>
            <div className="space-y-4">
              {resume.work.map((w, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-sm font-semibold">{w.position}</span>
                      {w.company && <span className="text-sm text-slate-600"> · {w.company}</span>}
                    </div>
                    <DateRange start={w.startDate} end={w.endDate} lang={lang} />
                  </div>
                  <Text value={w.summary} lang={lang} className="mt-0.5 block text-[13px] text-slate-600" />
                  <BulletList items={w.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.projects.length > 0 && (
          <Section title={lang === "zh" ? "PROJECTS / 项目" : "PROJECTS"}>
            <div className="space-y-4">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold">{p.name}</span>
                    <DateRange start={p.startDate} end={p.endDate} lang={lang} />
                  </div>
                  <Text value={p.description} lang={lang} className="mt-0.5 block text-[13px] text-slate-600" />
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
                <div key={i} className="flex items-baseline justify-between">
                  <div>
                    <span className="text-sm font-semibold">{e.institution}</span>
                    {(e.area || e.studyType) && (
                      <span className="text-sm text-slate-600"> · {[e.studyType, e.area].filter(Boolean).join(" · ")}</span>
                    )}
                    {e.score && <span className="text-sm text-slate-500"> · {e.score}</span>}
                  </div>
                  <DateRange start={e.startDate} end={e.endDate} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.skills.length > 0 && (
          <Section title={lang === "zh" ? "SKILLS / 技能" : "SKILLS"}>
            <div className="flex flex-wrap gap-x-6 gap-y-1.5">
              {resume.skills.map((s, i) => (
                <span key={i} className="text-[13px] text-slate-700">
                  {s.name}
                  {s.level && <span className="text-slate-400"> · {s.level}</span>}
                </span>
              ))}
            </div>
          </Section>
        )}

        {resume.languages.length > 0 && (
          <Section title={lang === "zh" ? "LANGUAGES / 语言" : "LANGUAGES"}>
            <div className="flex flex-wrap gap-x-6 gap-y-1.5">
              {resume.languages.map((l, i) => (
                <span key={i} className="text-[13px] text-slate-700">
                  {l.language}
                  {l.fluency && <span className="text-slate-400"> · {l.fluency}</span>}
                </span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
