import type { Resume } from "@resume/schema";
import { pickText } from "@resume/schema";
import { Text, Section, DateRange, BulletList } from "./shared";

/** 根据熟练度文本推断进度条宽度 */
function levelWidth(level?: string): string {
  if (!level) return "60%";
  const l = level.toLowerCase();
  if (/精通|专家|expert|master/.test(l)) return "92%";
  if (/熟练|proficient|advanced/.test(l)) return "78%";
  if (/熟悉|掌握|familiar|intermediate/.test(l)) return "62%";
  if (/了解|入门|basic|beginner/.test(l)) return "40%";
  return "60%";
}

function SidebarHeading({ children }: { children: string }) {
  return (
    <h2 className="mb-2.5 border-b border-slate-700/80 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-300">
      {children}
    </h2>
  );
}

/**
 * Sidebar 模板 —— 左侧深色侧栏（联系方式/技能/语言）+ 右侧内容
 * 贴近国内常见简历风格，信息密度高
 */
export default function SidebarTemplate({ resume }: { resume: Resume }) {
  const lang = resume.meta.language;
  const b = resume.basics;

  return (
    <div className="resume-font flex min-h-full bg-white text-slate-800">
      {/* 左侧栏 */}
      <aside className="w-[240px] shrink-0 bg-gradient-to-b from-slate-900 to-slate-800 px-6 py-8 text-slate-200">
        <div className="mb-7">
          <h1 className="text-[22px] font-bold leading-snug text-white">{b.name || "姓名"}</h1>
          {b.label && <p className="mt-1.5 text-xs font-medium text-indigo-300">{b.label}</p>}
        </div>

        <div className="mb-6">
          <SidebarHeading>{lang === "zh" ? "联系方式" : "Contact"}</SidebarHeading>
          <div className="space-y-1.5 break-all text-[11px] leading-relaxed text-slate-300">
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
          <div className="mb-6">
            <SidebarHeading>{lang === "zh" ? "专业技能" : "Skills"}</SidebarHeading>
            <div className="space-y-2.5">
              {resume.skills.map((s, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between text-[11px]">
                    <span className="text-slate-200">{s.name}</span>
                    {s.level && <span className="text-[10px] text-slate-400">{s.level}</span>}
                  </div>
                  <div className="mt-1 h-1 rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-400"
                      style={{ width: levelWidth(s.level) }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {resume.languages.length > 0 && (
          <div>
            <SidebarHeading>{lang === "zh" ? "语言能力" : "Languages"}</SidebarHeading>
            <div className="space-y-1.5 text-[11px]">
              {resume.languages.map((l, i) => (
                <p key={i} className="text-slate-200">
                  {l.language}
                  {l.fluency && <span className="text-slate-400"> · {l.fluency}</span>}
                </p>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* 右侧主内容 */}
      <div className="flex-1 px-7 py-8">
        {b.summary && pickText(b.summary, lang) && (
          <Section title={lang === "zh" ? "个人简介" : "Summary"} compact variant="accent">
            <Text value={b.summary} lang={lang} className="text-[12px] leading-relaxed text-slate-600" />
          </Section>
        )}

        {resume.work.length > 0 && (
          <Section title={lang === "zh" ? "工作经历" : "Experience"} compact variant="accent">
            <div className="space-y-3.5">
              {resume.work.map((w, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[13px] font-semibold text-slate-900">{w.position}</span>
                      {w.company && <span className="text-[12px] text-indigo-600"> · {w.company}</span>}
                    </div>
                    <DateRange start={w.startDate} end={w.endDate} lang={lang} />
                  </div>
                  <Text value={w.summary} lang={lang} className="mt-0.5 block text-[12px] text-slate-600" />
                  <BulletList items={w.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.projects.length > 0 && (
          <Section title={lang === "zh" ? "项目经历" : "Projects"} compact variant="accent">
            <div className="space-y-3.5">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] font-semibold text-slate-900">{p.name}</span>
                    <DateRange start={p.startDate} end={p.endDate} lang={lang} />
                  </div>
                  <Text value={p.description} lang={lang} className="mt-0.5 block text-[12px] text-slate-600" />
                  <BulletList items={p.highlights} lang={lang} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.education.length > 0 && (
          <Section title={lang === "zh" ? "教育经历" : "Education"} compact variant="accent">
            <div className="space-y-2">
              {resume.education.map((e, i) => (
                <div key={i} className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[13px] font-semibold text-slate-900">{e.institution}</span>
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
