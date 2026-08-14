/**
 * 空简历工厂 —— 新用户起点
 */

import type { Resume } from "./types";

export function emptyResume(template = "modern"): Resume {
  return {
    schema: "resume-auto/1",
    basics: {
      name: "",
      label: "",
      email: "",
      phone: "",
      location: {},
      summary: {},
      profiles: [],
    },
    work: [],
    education: [],
    skills: [],
    projects: [],
    awards: [],
    certificates: [],
    languages: [],
    interests: [],
    references: [],
    custom: [],
    meta: {
      template,
      language: "zh",
      updatedAt: new Date().toISOString(),
      hasAiGenerated: false,
    },
  };
}

/** 深拷贝简历（结构化克隆，避免引用共享） */
export function cloneResume(resume: Resume): Resume {
  return JSON.parse(JSON.stringify(resume)) as Resume;
}

/** 统计简历完成度（用于引导用户补全） */
export function completionScore(resume: Resume): { percent: number; filled: string[]; missing: string[] } {
  const filled: string[] = [];
  const missing: string[] = [];

  if (resume.basics.name) filled.push("姓名");
  else missing.push("姓名");

  if (resume.basics.label) filled.push("职位头衔");
  else missing.push("职位头衔");

  if (resume.basics.email || resume.basics.phone) filled.push("联系方式");
  else missing.push("联系方式");

  if (resume.basics.summary && (resume.basics.summary.zh || resume.basics.summary.en)) filled.push("个人简介");
  else missing.push("个人简介");

  if (resume.work.length > 0) filled.push("工作经历");
  else missing.push("工作经历");

  if (resume.education.length > 0) filled.push("教育经历");
  else missing.push("教育经历");

  if (resume.skills.length > 0) filled.push("技能");
  else missing.push("技能");

  if (resume.projects.length > 0) filled.push("项目经历");
  else missing.push("项目经历");

  const total = filled.length + missing.length;
  const percent = total === 0 ? 0 : Math.round((filled.length / total) * 100);
  return { percent, filled, missing };
}
