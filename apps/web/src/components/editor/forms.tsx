"use client";

import { useResumeStore } from "@/store/resumeStore";
import { localizedField, Field, TextInput, TextArea, BulletTextArea, Card, AddButton } from "./fields";

export function BasicsForm() {
  const resume = useResumeStore((s) => s.resume);
  const setBasics = useResumeStore((s) => s.setBasics);
  const lang = resume.meta.language;
  const b = resume.basics;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="姓名">
          <TextInput value={b.name} onChange={(v) => setBasics({ name: v })} placeholder="张三 / Zhang San" />
        </Field>
        <Field label="职位头衔">
          <TextInput value={b.label ?? ""} onChange={(v) => setBasics({ label: v })} placeholder="前端工程师" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="邮箱">
          <TextInput value={b.email ?? ""} onChange={(v) => setBasics({ email: v })} placeholder="you@example.com" />
        </Field>
        <Field label="电话">
          <TextInput value={b.phone ?? ""} onChange={(v) => setBasics({ phone: v })} placeholder="138-0000-0000" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="城市">
          <TextInput
            value={b.location?.city ?? ""}
            onChange={(v) => setBasics({ location: { ...b.location, city: v } })}
            placeholder="北京"
          />
        </Field>
        <Field label="个人主页 / 作品链接">
          <TextInput value={b.url ?? ""} onChange={(v) => setBasics({ url: v })} placeholder="https://..." />
        </Field>
      </div>
      <Field label="个人简介" hint={`当前编辑语言：${lang === "zh" ? "中文" : "English"}`}>
        <TextArea
          value={b.summary ? (lang === "zh" ? b.summary.zh ?? "" : b.summary.en ?? "") : ""}
          onChange={(v) => setBasics({ summary: localizedField(b.summary, lang, v) })}
          placeholder="用 2-3 句话概括你的核心优势与求职方向…"
          rows={4}
        />
      </Field>
      <Field label="社交主页" hint="每行一个：平台 | 账号，如 GitHub | username">
        <TextArea
          value={(b.profiles ?? []).map((p) => `${p.network} | ${p.username}`).join("\n")}
          onChange={(v) => {
            const profiles = v
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean)
              .map((l) => {
                const [network, username] = l.split("|").map((s) => s.trim());
                return { network: network || "", username: username || "" };
              });
            setBasics({ profiles });
          }}
          rows={2}
        />
      </Field>
    </div>
  );
}

export function WorkForm() {
  const resume = useResumeStore((s) => s.resume);
  const addWork = useResumeStore((s) => s.addWork);
  const updateWork = useResumeStore((s) => s.updateWork);
  const removeWork = useResumeStore((s) => s.removeWork);
  const lang = resume.meta.language;

  return (
    <div className="space-y-3">
      {resume.work.map((w, i) => (
        <Card key={i} title={`工作经历 ${i + 1}`} onRemove={() => removeWork(i)}>
          <div className="grid grid-cols-2 gap-2">
            <Field label="公司">
              <TextInput value={w.company} onChange={(v) => updateWork(i, { company: v })} placeholder="公司名称" />
            </Field>
            <Field label="职位">
              <TextInput value={w.position} onChange={(v) => updateWork(i, { position: v })} placeholder="职位名称" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="开始时间" hint="如 2021-06">
              <TextInput value={w.startDate ?? ""} onChange={(v) => updateWork(i, { startDate: v })} placeholder="2021-06" />
            </Field>
            <Field label="结束时间" hint="留空或填「至今」">
              <TextInput value={w.endDate ?? ""} onChange={(v) => updateWork(i, { endDate: v })} placeholder="至今" />
            </Field>
          </div>
          <Field label="工作描述（可选）">
            <TextArea
              value={w.summary ? (lang === "zh" ? w.summary.zh ?? "" : w.summary.en ?? "") : ""}
              onChange={(v) => updateWork(i, { summary: localizedField(w.summary, lang, v) })}
              rows={2}
            />
          </Field>
          <Field label="成就亮点" hint="每行一条，建议「动词开头 + 量化结果」，如：主导重构订单系统，性能提升 40%">
            <BulletTextArea
              items={w.highlights}
              lang={lang}
              onChange={(items) => updateWork(i, { highlights: items })}
              placeholder={"使用 Vue3 重构核心模块…\n优化构建流程，部署时间缩短 50%"}
            />
          </Field>
        </Card>
      ))}
      <AddButton onClick={addWork} label="添加工作经历" />
    </div>
  );
}

export function EducationForm() {
  const resume = useResumeStore((s) => s.resume);
  const addEducation = useResumeStore((s) => s.addEducation);
  const updateEducation = useResumeStore((s) => s.updateEducation);
  const removeEducation = useResumeStore((s) => s.removeEducation);

  return (
    <div className="space-y-3">
      {resume.education.map((e, i) => (
        <Card key={i} title={`教育经历 ${i + 1}`} onRemove={() => removeEducation(i)}>
          <div className="grid grid-cols-2 gap-2">
            <Field label="学校">
              <TextInput value={e.institution} onChange={(v) => updateEducation(i, { institution: v })} placeholder="大学名称" />
            </Field>
            <Field label="学历">
              <TextInput value={e.studyType ?? ""} onChange={(v) => updateEducation(i, { studyType: v })} placeholder="本科 / 硕士" />
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Field label="专业">
              <TextInput value={e.area ?? ""} onChange={(v) => updateEducation(i, { area: v })} placeholder="计算机科学" />
            </Field>
            <Field label="开始时间">
              <TextInput value={e.startDate ?? ""} onChange={(v) => updateEducation(i, { startDate: v })} placeholder="2017-09" />
            </Field>
            <Field label="结束时间">
              <TextInput value={e.endDate ?? ""} onChange={(v) => updateEducation(i, { endDate: v })} placeholder="2021-06" />
            </Field>
          </div>
          <Field label="成绩 / GPA（可选）">
            <TextInput value={e.score ?? ""} onChange={(v) => updateEducation(i, { score: v })} placeholder="3.8/4.0" />
          </Field>
        </Card>
      ))}
      <AddButton onClick={addEducation} label="添加教育经历" />
    </div>
  );
}

export function SkillsForm() {
  const resume = useResumeStore((s) => s.resume);
  const addSkill = useResumeStore((s) => s.addSkill);
  const updateSkill = useResumeStore((s) => s.updateSkill);
  const removeSkill = useResumeStore((s) => s.removeSkill);

  return (
    <div className="space-y-3">
      {resume.skills.map((s, i) => (
        <Card key={i} title={`技能 ${i + 1}`} onRemove={() => removeSkill(i)}>
          <div className="grid grid-cols-2 gap-2">
            <Field label="技能名称">
              <TextInput value={s.name} onChange={(v) => updateSkill(i, { name: v })} placeholder="React / TypeScript" />
            </Field>
            <Field label="熟练度（可选）">
              <TextInput value={s.level ?? ""} onChange={(v) => updateSkill(i, { level: v })} placeholder="熟练 / 精通" />
            </Field>
          </div>
        </Card>
      ))}
      <AddButton onClick={addSkill} label="添加技能" />
    </div>
  );
}

export function ProjectsForm() {
  const resume = useResumeStore((s) => s.resume);
  const addProject = useResumeStore((s) => s.addProject);
  const updateProject = useResumeStore((s) => s.updateProject);
  const removeProject = useResumeStore((s) => s.removeProject);
  const lang = resume.meta.language;

  return (
    <div className="space-y-3">
      {resume.projects.map((p, i) => (
        <Card key={i} title={`项目 ${i + 1}`} onRemove={() => removeProject(i)}>
          <div className="grid grid-cols-3 gap-2">
            <Field label="项目名称">
              <TextInput value={p.name} onChange={(v) => updateProject(i, { name: v })} placeholder="项目名称" />
            </Field>
            <Field label="开始时间">
              <TextInput value={p.startDate ?? ""} onChange={(v) => updateProject(i, { startDate: v })} placeholder="2023-01" />
            </Field>
            <Field label="结束时间">
              <TextInput value={p.endDate ?? ""} onChange={(v) => updateProject(i, { endDate: v })} placeholder="至今" />
            </Field>
          </div>
          <Field label="项目描述（可选）">
            <TextArea
              value={p.description ? (lang === "zh" ? p.description.zh ?? "" : p.description.en ?? "") : ""}
              onChange={(v) => updateProject(i, { description: localizedField(p.description, lang, v) })}
              rows={2}
            />
          </Field>
          <Field label="项目亮点" hint="每行一条，突出你的贡献和成果">
            <BulletTextArea
              items={p.highlights}
              lang={lang}
              onChange={(items) => updateProject(i, { highlights: items })}
              placeholder={"独立设计数据库 schema…\n上线后服务 DAU 5k 用户"}
            />
          </Field>
          <Field label="技术栈（可选，逗号分隔）">
            <TextInput
              value={(p.keywords ?? []).map((k) => (lang === "zh" ? k.zh ?? "" : k.en ?? "")).filter(Boolean).join(", ")}
              onChange={(v) =>
                updateProject(i, {
                  keywords: v
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((k) => ({ [lang]: k })),
                })
              }
              placeholder="React, Node.js, PostgreSQL"
            />
          </Field>
        </Card>
      ))}
      <AddButton onClick={addProject} label="添加项目" />
    </div>
  );
}
