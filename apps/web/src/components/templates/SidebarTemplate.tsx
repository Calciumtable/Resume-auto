import type { Resume } from "@resume/schema";
import { pickText } from "@resume/schema";
import { Text, Section, DateRange, BulletList } from "./shared";

/**
 * Sidebar 模板 —— 左侧深色侧栏（联系方式/技能/语言）+ 右侧内容
 * 贴近国内常见简历风格，信息密度高
 */
export default function SidebarTemplate({ resume }: { resume: Resume }) {
  const lang = resume.meta.language;
  const b = resume.basics;

  return (
    <div className="resume-font bg-white text-slate-800 min-h-full flex">
      {/* 左侧栏 */}
      <aside className="w-[240px] shrink-0 bg-slate-800 text-slate-200 px-5 py-6">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-white">{b.name || "姓名"}</h1>
          {b.label && <p className="text-xs text-slate-300 mt-1">{b.label}</p>}
        </div>

        <div className="mb-4">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            {lang === "zh" ? "联系方式" : "Contact"}
          </h2>
          <div className="space-y-1 text-[11px] text-slate-300 break-all">
            {b.email && <p>{b.email}</p>}
            {b.phone && <p>{b.phone}</p>}
            {b.location?.city && <p>{b.location.city}</p>}
            {b.url && <p>{b.url}</p>}
            {b.profiles?.map((p) => (
              <p key={p.network}>
                {p.network}: {p.username}
              </p>
            ))}
          </div>
        </div>

        {resume.skills.length > 0 && (
          <div className="mb-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              {lang === "zh" ? "专业技能" : "Skills"}
            </h2>
            <div className="space-y-1.5">
              {resume.skills.map((s, i) => (
                <div key={i}>
                  <div className="flex justify-between text-[11px]">
                    <span>{s.name}</span>
                    {s.level && <span className="text-slate-400">{s.level}</span>}
                  </div>
                  <div className="h-0.5 bg-slate-600 rounded-full mt-0.5">
                    <div className="h-full bg-slate-300 rounded-full" style={{ width: "70%" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {resume.languages.length > 0 && (
          <div>
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              {lang === "zh" ? "语言能力" : "Languages"}
            </h2>
            <div className="space-y-1 text-[11px]">
              {resume.languages.map((l, i) => (
                <p key={i}>
                  {l.language}
                  {l.fluency && <span className="text-slate-400"> · {l.fluency}</span>}
                </p>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* 右侧主内容 */}
      <div className="flex-1 px-6 py-6">
        {b.summary && pickText(b.summary, lang) && (
          <Section title={lang === "zh" ? "个人简介" : "Summary"} compact>
            <Text value={b.summary} lang={lang} className="text-[12px] leading-relaxed text-slate-600" />
          </Section>
        )}

        {resume.work.length > 0 && (
          <Section title={lang === "zh" ? "工作经历" : "Experience"} compact>
            <div className="space-y-2.5">
              {resume.work.map((w, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="font-semibold text-[13px]">{w.position}</span>
                      {w.company && <span className="text-[12px] text-slate-500"> · {w.company}</span>}
                    </div>
                    <DateRange start={w.startDate} end={w.endDate} lang={lang} />
                  </div>
                  <Text value={w.summary} lang={lang} className="block text-[12px] text-slate-600 mt-0.5" />
                  <BulletList items={w.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.projects.length > 0 && (
          <Section title={lang === "zh" ? "项目经历" : "Projects"} compact>
            <div className="space-y-2.5">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <span className="font-semibold text-[13px]">{p.name}</span>
                    <DateRange start={p.startDate} end={p.endDate} lang={lang} />
                  </div>
                  <Text value={p.description} lang={lang} className="block text-[12px] text-slate-600 mt-0.5" />
                  <BulletList items={p.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.education.length > 0 && (
          <Section title={lang === "zh" ? "教育经历" : "Education"} compact>
            <div className="space-y-1.5">
              {resume.education.map((e, i) => (
                <div key={i} className="flex justify-between items-baseline">
                  <div>
                    <span className="font-semibold text-[13px]">{e.institution}</span>
                    {(e.area || e.studyType) && (
                      <span className="text-[12px] text-slate-500"> · {[e.studyType, e.area].filter(Boolean).join(" · ")}</span>
                    )}
                  </div>
                  <DateRange start={e.startDate} end={e.endDate} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
