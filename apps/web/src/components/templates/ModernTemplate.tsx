import type { Resume } from "@resume/schema";
import { pickText } from "@resume/schema";
import { Text, Section, DateRange, BulletList } from "./shared";

/**
 * Modern 模板 —— 深色渐变头部 + 靛蓝点缀的单栏主体（ATS 友好）
 */
export default function ModernTemplate({ resume }: { resume: Resume }) {
  const lang = resume.meta.language;
  const { basics } = resume;

  return (
    <div className="resume-font min-h-full bg-white text-slate-800">
      {/* 头部 */}
      <header className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 px-8 pb-7 pt-8 text-white">
        <h1 className="text-[26px] font-bold tracking-wide">{basics.name || "你的姓名"}</h1>
        {basics.label && <p className="mt-1 text-sm font-medium text-indigo-300">{basics.label}</p>}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
          {[
            basics.email,
            basics.phone,
            basics.location?.city,
            basics.url,
            ...(basics.profiles?.map((p) => `${p.network}: ${p.username}`) ?? []),
          ]
            .filter(Boolean)
            .map((item, i) => (
              <span key={i} className="flex items-center gap-3">
                {i > 0 && <span className="h-0.5 w-0.5 rounded-full bg-slate-500" />}
                {item}
              </span>
            ))}
        </div>
        {/* 底部渐变强调线 */}
        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-400" />
      </header>

      <div className="px-8 py-6">
        {basics.summary && pickText(basics.summary, lang) && (
          <Section title={lang === "zh" ? "个人简介" : "Summary"} variant="accent">
            <Text value={basics.summary} lang={lang} className="text-[13px] leading-relaxed text-slate-600" />
          </Section>
        )}

        {resume.work.length > 0 && (
          <Section title={lang === "zh" ? "工作经历" : "Work Experience"} variant="accent">
            <div className="space-y-4">
              {resume.work.map((w, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-sm font-semibold text-slate-900">{w.position}</span>
                      {w.company && <span className="text-sm text-indigo-600"> · {w.company}</span>}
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
          <Section title={lang === "zh" ? "项目经历" : "Projects"} variant="accent">
            <div className="space-y-4">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-slate-900">{p.name}</span>
                    <DateRange start={p.startDate} end={p.endDate} lang={lang} />
                  </div>
                  <Text value={p.description} lang={lang} className="mt-0.5 block text-[13px] text-slate-600" />
                  <BulletList items={p.highlights} lang={lang} />
                  {p.keywords && p.keywords.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {p.keywords.map((k, ki) => {
                        const kw = pickText(k, lang);
                        return kw ? (
                          <span
                            key={ki}
                            className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                          >
                            {kw}
                          </span>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.education.length > 0 && (
          <Section title={lang === "zh" ? "教育经历" : "Education"} variant="accent">
            <div className="space-y-2">
              {resume.education.map((e, i) => (
                <div key={i} className="flex items-baseline justify-between">
                  <div>
                    <span className="text-sm font-semibold text-slate-900">{e.institution}</span>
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
          <Section title={lang === "zh" ? "专业技能" : "Skills"} variant="accent">
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((s, i) => (
                <span
                  key={i}
                  className="rounded-full border border-indigo-100 bg-indigo-50/60 px-3 py-1 text-[12px] font-medium text-slate-700"
                >
                  {s.name}
                  {s.level && <span className="text-slate-400"> · {s.level}</span>}
                </span>
              ))}
            </div>
          </Section>
        )}

        {resume.languages.length > 0 && (
          <Section title={lang === "zh" ? "语言能力" : "Languages"} variant="accent">
            <div className="flex flex-wrap gap-x-6 gap-y-1">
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
