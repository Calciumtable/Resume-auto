/**
 * 简历数据模型 —— 基于 JSON Resume 标准 (https://jsonresume.org/schema) 扩展
 *
 * 扩展点：
 * 1. 所有自由文本字段使用 LocalizedText（双语一等公民）
 * 2. 增加 meta 字段（模板、语言偏好等渲染元信息，不属于简历本体）
 * 3. 增加 custom 模块兜底（未来自定义模块）
 */

import type { LocalizedText, Language } from "./localized";

export interface ResumeBasics {
  name: string;
  label?: string; // 职位头衔
  image?: string; // 照片 URL
  email?: string;
  phone?: string;
  url?: string;
  location?: {
    address?: string;
    postalCode?: string;
    city?: string;
    countryCode?: string;
    region?: string;
  };
  summary?: LocalizedText;
  profiles?: Array<{
    network: string;
    username: string;
    url?: string;
  }>;
}

export interface ResumeWork {
  company: string;
  position: string;
  url?: string;
  startDate?: string; // ISO 8601, 如 "2021-06"
  endDate?: string; // 或 "Present" / "至今"
  summary?: LocalizedText;
  highlights?: LocalizedText[];
}

export interface ResumeEducation {
  institution: string;
  url?: string;
  area?: string; // 专业
  studyType?: string; // 学历
  startDate?: string;
  endDate?: string;
  score?: string; // GPA 等
}

export interface ResumeSkill {
  name: string;
  level?: string;
  keywords?: LocalizedText[];
}

export interface ResumeProject {
  name: string;
  description?: LocalizedText;
  highlights?: LocalizedText[];
  keywords?: LocalizedText[];
  url?: string;
  roles?: string[];
  entity?: string; // 所属组织
  type?: string;
  startDate?: string;
  endDate?: string;
}

export interface ResumeAward {
  title: string;
  date?: string;
  awarder?: string;
  summary?: LocalizedText;
}

export interface ResumeCertificate {
  name: string;
  date?: string;
  issuer?: string;
  url?: string;
}

export interface ResumeLanguage {
  language: string;
  fluency?: string;
}

export interface ResumeInterest {
  name: string;
  keywords?: string[];
}

export interface ResumeReference {
  name: string;
  reference?: LocalizedText;
}

/** 自定义模块兜底 */
export interface ResumeCustomSection {
  /** 模块标识，如 "publications" */
  id: string;
  title: LocalizedText;
  items: Array<{
    title?: LocalizedText;
    date?: string;
    subtitle?: LocalizedText;
    description?: LocalizedText;
  }>;
}

/** 渲染/存储元信息（不属于简历本体，导出到外部时应剥离） */
export interface ResumeMeta {
  /** 模板 id */
  template: string;
  /** 默认渲染语言 */
  language: Language;
  /** 最近更新时间 */
  updatedAt?: string;
  /** AI 生成内容标记：true 表示含 AI 生成内容，供 UI 提示审阅 */
  hasAiGenerated?: boolean;
}

export interface Resume {
  schema: string; // 固定为 "resume-auto/1"
  basics: ResumeBasics;
  work: ResumeWork[];
  education: ResumeEducation[];
  skills: ResumeSkill[];
  projects: ResumeProject[];
  awards: ResumeAward[];
  certificates: ResumeCertificate[];
  languages: ResumeLanguage[];
  interests: ResumeInterest[];
  references: ResumeReference[];
  custom: ResumeCustomSection[];
  meta: ResumeMeta;
}
