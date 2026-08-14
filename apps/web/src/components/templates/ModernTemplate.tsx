import type { Resume } from "@resume/schema";
import { pickText } from "@resume/schema";
import { Text, Section, DateRange, BulletList } from "./shared";

/**
 * Modern 模板 —— 顶部渐变头部 + 单栏主体（ATS 友好）
 */
export default function ModernTemplate({ resume }: { resume: Resume }) {
  const lang = resume.meta.language;
  const { basics } = resume;

  return (
    <div className="resume-font bg-white text-slate-800 min-h-full">
      {/* 头部 */}
      <header className="bg-gradient-to-r from-slate-800 to-slate-600 text-white px-8 py-6">
        <h1 className="text-2xl font-bold tracking-wide">{basics.name || "你的姓名"}</h1>
        {basics.label && <p className="text-sm text-slate-200 mt-1">{basics.label}</p>}
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-slate-300">
          {basics.email && <span>{basics.email}</span>}
          {basics.phone && <span>{basics.phone}</span>}
          {basics.location?.city && <span>{basics.location.city}</span>}
          {basics.url && <span>{basics.url}</span>}
          {basics.profiles?.map((p) => (
            <span key={p.network}>
              {p.network}: {p.username}
            </span>
          ))}
        </div>
      </header>

      <div className="px-8 py-6">
        {basics.summary && pickText(basics.summary, lang) && (
          <Section title={lang === "zh" ? "个人简介" : "Summary"}>
            <Text value={basics.summary} lang={lang} className="text-[13px] leading-relaxed text-slate-700" />
          </Section>
        )}

        {resume.work.length > 0 && (
          <Section title={lang === "zh" ? "工作经历" : "Work Experience"}>
            <div className="space-y-3">
              {resume.work.map((w, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="font-semibold text-sm">{w.position}</span>
                      {w.company && <span className="text-sm text-slate-500"> · {w.company}</span>}
                    </div>
                    <DateRange start={w.startDate} end={w.endDate} lang={lang} />
                  </div>
                  <Text value={w.summary} lang={lang} className="block text-[13px] text-slate-600 mt-0.5" />
                  <BulletList items={w.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.projects.length > 0 && (
          <Section title={lang === "zh" ? "项目经历" : "Projects"}>
            <div className="space-y-3">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-semibold text-sm">{p.name}</span>
                    <DateRange start={p.startDate} end={p.endDate} lang={lang} />
                  </div>
                  <Text value={p.description} lang={lang} className="block text-[13px] text-slate-600 mt-0.5" />
                  <BulletList items={p.highlights} lang={lang} />
                  {p.keywords && p.keywords.length > 0 && (
                    <p className="text-xs text-slate-500 mt-1">
                      {lang === "zh" ? "技术栈：" : "Tech: "}
                      {p.keywords.map((k) => pickText(k, lang)).filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.education.length > 0 && (
          <Section title={lang === "zh" ? "教育经历" : "Education"}>
            <div className="space-y-2">
              {resume.education.map((e, i) => (
                <div key={i} className="flex justify-between items-baseline">
                  <div>
                    <span className="font-semibold text-sm">{e.institution}</span>
                    {(e.area || e.studyType) && (
                      <span className="text-sm text-slate-500">
                        {" "}
                        · {[e.studyType, e.area].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </div>
                  <DateRange start={e.startDate} end={e.endDate} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.skills.length > 0 && (
          <Section title={lang === "zh" ? "专业技能" : "Skills"}>
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((s, i) => (
                <span key={i} className="text-[13px] px-2.5 py-1 bg-slate-100 border border-slate-200 rounded">
                  {s.name}
                  {s.level && <span className="text-slate-500"> · {s.level}</span>}
                </span>
              ))}
            </div>
          </Section>
        )}

        {resume.languages.length > 0 && (
          <Section title={lang === "zh" ? "语言能力" : "Languages"}>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {resume.languages.map((l, i) => (
                <span key={i} className="text-[13px]">
                  {l.language}
                  {l.fluency && <span className="text-slate-500"> · {l.fluency}</span>}
                </span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
