/**
 * Zod 校验 —— AI 输出的安全网
 *
 * 所有 AI 管道（解析/生成/润色/翻译）的 JSON 输出都会经过这里的
 * safeParse 校验，失败则自动重试。
 */

import { z } from "zod";

const localizedTextSchema = z
  .union([
    z.string(),
    z.object({
      zh: z.string().optional(),
      en: z.string().optional(),
    }),
  ])
  .optional();

const localizedTextListSchema = z.array(localizedTextSchema).optional();

export const resumeBasicsSchema = z.object({
  name: z.string().min(1),
  label: z.string().optional(),
  image: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  url: z.string().optional(),
  location: z
    .object({
      address: z.string().optional(),
      postalCode: z.string().optional(),
      city: z.string().optional(),
      countryCode: z.string().optional(),
      region: z.string().optional(),
    })
    .optional(),
  summary: localizedTextSchema,
  profiles: z
    .array(
      z.object({
        network: z.string(),
        username: z.string(),
        url: z.string().optional(),
      })
    )
    .optional(),
});

export const resumeWorkSchema = z.object({
  company: z.string().min(1),
  position: z.string().min(1),
  url: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  summary: localizedTextSchema,
  highlights: localizedTextListSchema,
});

export const resumeEducationSchema = z.object({
  institution: z.string().min(1),
  url: z.string().optional(),
  area: z.string().optional(),
  studyType: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  score: z.string().optional(),
});

export const resumeSkillSchema = z.object({
  name: z.string().min(1),
  level: z.string().optional(),
  keywords: localizedTextListSchema,
});

export const resumeProjectSchema = z.object({
  name: z.string().min(1),
  description: localizedTextSchema,
  highlights: localizedTextListSchema,
  keywords: localizedTextListSchema,
  url: z.string().optional(),
  roles: z.array(z.string()).optional(),
  entity: z.string().optional(),
  type: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const resumeAwardSchema = z.object({
  title: z.string().min(1),
  date: z.string().optional(),
  awarder: z.string().optional(),
  summary: localizedTextSchema,
});

export const resumeCertificateSchema = z.object({
  name: z.string().min(1),
  date: z.string().optional(),
  issuer: z.string().optional(),
  url: z.string().optional(),
});

export const resumeLanguageSchema = z.object({
  language: z.string().min(1),
  fluency: z.string().optional(),
});

export const resumeInterestSchema = z.object({
  name: z.string().min(1),
  keywords: z.array(z.string()).optional(),
});

export const resumeReferenceSchema = z.object({
  name: z.string().min(1),
  reference: localizedTextSchema,
});

export const resumeCustomSectionSchema = z.object({
  id: z.string(),
  title: localizedTextSchema,
  items: z.array(
    z.object({
      title: localizedTextSchema,
      date: z.string().optional(),
      subtitle: localizedTextSchema,
      description: localizedTextSchema,
    })
  ),
});

export const resumeMetaSchema = z.object({
  template: z.string().default("modern"),
  language: z.enum(["zh", "en"]).default("zh"),
  updatedAt: z.string().optional(),
  hasAiGenerated: z.boolean().optional(),
});

/** 完整简历 schema —— 用于校验 AI 输出的整份简历 */
export const resumeSchema = z.object({
  schema: z.string().default("resume-auto/1"),
  basics: resumeBasicsSchema,
  work: z.array(resumeWorkSchema).default([]),
  education: z.array(resumeEducationSchema).default([]),
  skills: z.array(resumeSkillSchema).default([]),
  projects: z.array(resumeProjectSchema).default([]),
  awards: z.array(resumeAwardSchema).default([]),
  certificates: z.array(resumeCertificateSchema).default([]),
  languages: z.array(resumeLanguageSchema).default([]),
  interests: z.array(resumeInterestSchema).default([]),
  references: z.array(resumeReferenceSchema).default([]),
  custom: z.array(resumeCustomSectionSchema).default([]),
  meta: resumeMetaSchema.default({ template: "modern", language: "zh" }),
});

/** 宽松输入 schema：允许只填部分模块（AI 单模块输出校验用） */
export const resumePartialSchema = resumeSchema.partial();

/** 单模块输出 schema（AI 管道产物） */
export const workItemSchema = resumeWorkSchema;
export const educationItemSchema = resumeEducationSchema;
export const skillItemSchema = resumeSkillSchema;
export const projectItemSchema = resumeProjectSchema;
