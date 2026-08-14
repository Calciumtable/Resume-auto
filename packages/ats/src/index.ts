/**
 * ATS 检查规则引擎 —— 无需 LLM 的本地规则检查
 * 借鉴 OpenResume 的实时解析反馈思路：检查简历的 ATS 友好度
 * （信息完整性 / 格式规范 / 量化表达 / 一页纸估算）
 */

import type { Resume, LocalizedText } from "@resume/schema";
import { pickText } from "@resume/schema";

export type Severity = "error" | "warning" | "info";

export interface AtsIssue {
  id: string;
  severity: Severity;
  /** 所属模块 */
  section: string;
  /** 问题描述 */
  message: string;
  /** 修改建议 */
  suggestion: string;
}

export interface AtsReport {
  /** 0-100 分 */
  score: number;
  issues: AtsIssue[];
  /** 各严重级别数量 */
  counts: { error: number; warning: number; info: number };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}(-\d{2})?$/;
/** 常见英文动作动词（用于英文 highlight 动词开头检查） */
const ACTION_VERBS = new Set([
  "led", "built", "designed", "developed", "created", "implemented", "improved",
  "optimized", "managed", "delivered", "launched", "architected", "refactored",
  "reduced", "increased", "achieved", "spearheaded", "drove", "established",
  "migrated", "automated", "accelerated", "mentored", "coordinated", "initiated",
]);

export function runAtsCheck(resume: Resume): AtsReport {
  const issues: AtsIssue[] = [];
  const lang = resume.meta.language;
  const b = resume.basics;

  // ---------- 基本信息 ----------
  if (!b.name.trim()) {
    issues.push({
      id: "name-missing",
      severity: "error",
      section: "基本信息",
      message: "缺少姓名",
      suggestion: "在「基本信息」中填写姓名，中英文简历建议同时提供（如：张三 / Zhang San）",
    });
  }
  if (!b.email && !b.phone) {
    issues.push({
      id: "contact-missing",
      severity: "error",
      section: "基本信息",
      message: "缺少联系方式（邮箱或电话）",
      suggestion: "至少填写邮箱或电话，招聘方需要联系方式才能约面",
    });
  } else {
    if (!b.email) {
      issues.push({ id: "email-missing", severity: "warning", section: "基本信息", message: "缺少邮箱", suggestion: "添加常用邮箱，建议使用姓名拼音（zhangsan@xx.com）更专业" });
    } else if (!EMAIL_RE.test(b.email)) {
      issues.push({ id: "email-format", severity: "error", section: "基本信息", message: "邮箱格式不正确", suggestion: "检查邮箱格式，应为 name@domain.com" });
    }
    if (!b.phone) {
      issues.push({ id: "phone-missing", severity: "warning", section: "基本信息", message: "缺少电话", suggestion: "添加手机号，方便招聘方电话联系" });
    }
  }
  if (!b.location?.city) {
    issues.push({ id: "city-missing", severity: "info", section: "基本信息", message: "未填写所在城市", suggestion: "填写城市有助于筛选本地候选人或评估通勤" });
  }
  if (!b.label) {
    issues.push({ id: "label-missing", severity: "info", section: "基本信息", message: "未填写职位头衔", suggestion: "在姓名下方写目标职位（如：高级前端工程师），帮助 ATS 快速归类" });
  }
  const summary = pickText(b.summary, lang);
  if (!summary) {
    issues.push({ id: "summary-missing", severity: "warning", section: "基本信息", message: "缺少个人简介", suggestion: "用 2-3 句话概括核心优势、年限和求职方向，是 ATS 关键词匹配的重要区域" });
  } else if (summary.length < 30) {
    issues.push({ id: "summary-short", severity: "info", section: "基本信息", message: "个人简介偏短", suggestion: "补充 1-2 句：技术栈、行业经验、突出成就" });
  }

  // ---------- 工作经历 ----------
  if (resume.work.length === 0 && resume.projects.length === 0) {
    issues.push({
      id: "experience-empty",
      severity: "warning",
      section: "经历",
      message: "没有任何工作或项目经历",
      suggestion: "添加工作经历或项目经历，经历是 ATS 和 HR 评估的核心",
    });
  }
  resume.work.forEach((w, i) => {
    const sec = `工作经历 ${i + 1}`;
    if (!w.company.trim()) issues.push({ id: `work-${i}-company`, severity: "warning", section: sec, message: "公司名称未填写", suggestion: "填写公司全称，便于 ATS 识别与背景核实" });
    if (!w.position.trim()) issues.push({ id: `work-${i}-position`, severity: "warning", section: sec, message: "职位名称未填写", suggestion: "填写具体职位（如：高级前端工程师）" });
    if (!w.startDate) issues.push({ id: `work-${i}-start`, severity: "warning", section: sec, message: "缺少开始时间", suggestion: "按 YYYY-MM 格式填写开始时间（如 2021-06）" });
    if (!w.endDate) issues.push({ id: `work-${i}-end`, severity: "info", section: sec, message: "缺少结束时间", suggestion: "若仍在职填「至今」，否则填离职时间" });
    [w.startDate, w.endDate].forEach((d, di) => {
      if (d && !DATE_RE.test(d) && !/至今|present/i.test(d)) {
        issues.push({ id: `work-${i}-date${di}`, severity: "warning", section: sec, message: `日期格式不规范：${d}`, suggestion: "使用 YYYY-MM 格式（如 2021-06），ATS 才能正确解析时间线" });
      }
    });
    const highlights = (w.highlights ?? []).map((h) => pickText(h, lang)).filter(Boolean);
    if (highlights.length === 0) {
      issues.push({ id: `work-${i}-hl-empty`, severity: "warning", section: sec, message: "没有成就亮点", suggestion: "用 2-4 条 highlight 描述职责与成果，避免只写职位描述" });
    } else {
      checkHighlights(highlights, sec, `工作经历 ${i + 1}`, issues, lang);
    }
  });

  // ---------- 项目经历 ----------
  resume.projects.forEach((p, i) => {
    const sec = `项目经历 ${i + 1}`;
    if (!p.name.trim()) issues.push({ id: `proj-${i}-name`, severity: "warning", section: sec, message: "项目名称未填写", suggestion: "填写项目名称" });
    const highlights = (p.highlights ?? []).map((h) => pickText(h, lang)).filter(Boolean);
    if (highlights.length === 0) {
      issues.push({ id: `proj-${i}-hl-empty`, severity: "info", section: sec, message: "项目缺少亮点描述", suggestion: "说明你在项目中的角色、技术方案和成果" });
    } else {
      checkHighlights(highlights, sec, `项目经历 ${i + 1}`, issues, lang);
    }
  });

  // ---------- 教育经历 ----------
  resume.education.forEach((e, i) => {
    if (!e.institution.trim()) {
      issues.push({ id: `edu-${i}-school`, severity: "warning", section: `教育经历 ${i + 1}`, message: "学校名称未填写", suggestion: "填写学校全称" });
    }
  });

  // ---------- 技能 ----------
  if (resume.skills.length === 0) {
    issues.push({ id: "skills-empty", severity: "warning", section: "专业技能", message: "没有填写技能", suggestion: "列出 5-10 项核心技能（技术栈/工具/软技能），覆盖 JD 关键词" });
  }

  // ---------- 一页纸估算 ----------
  const totalEntries = resume.work.length + resume.projects.length + resume.education.length;
  if (totalEntries > 8) {
    issues.push({ id: "too-long", severity: "info", section: "整体", message: `经历条目较多（${totalEntries} 项）`, suggestion: "优先保留最近 5-8 条，控制在一页纸内（国内求职惯例）" });
  }

  return buildReport(issues);
}

/** 检查 highlights 的量化与动词表达 */
function checkHighlights(
  highlights: string[],
  section: string,
  label: string,
  issues: AtsIssue[],
  lang: string
) {
  // 量化检查：是否至少一条包含数字
  const hasNumbers = highlights.some((h) => /\d/.test(h));
  if (!hasNumbers) {
    issues.push({
      id: `quant-${label}`,
      severity: "info",
      section,
      message: "亮点缺少量化数据",
      suggestion: "补充数字：规模（用户/数据量）、百分比（提升/降低）、时间（天/小时）等",
    });
  }
  // 英文简历：动词开头检查
  if (lang === "en") {
    const nonVerbStart = highlights.filter((h) => {
      const first = h.trim().toLowerCase().split(/\s+/)[0]?.replace(/[^a-z]/g, "");
      return first ? !ACTION_VERBS.has(first) : true;
    });
    if (nonVerbStart.length > 0) {
      issues.push({
        id: `verb-${label}`,
        severity: "info",
        section,
        message: `${nonVerbStart.length} 条亮点未以动作动词开头`,
        suggestion: "英文简历每条以动词过去式开头（Led / Built / Improved / Reduced...）",
      });
    }
  }
  // 过长条目提示
  const tooLong = highlights.filter((h) => h.length > 120);
  if (tooLong.length > 0) {
    issues.push({
      id: `long-${label}`,
      severity: "info",
      section,
      message: `${tooLong.length} 条亮点超过 120 字符`,
      suggestion: "精简为「动词 + 做了什么 + 量化结果」的单句，ATS 与 HR 更易扫读",
    });
  }
}

function buildReport(issues: AtsIssue[]): AtsReport {
  const counts = {
    error: issues.filter((i) => i.severity === "error").length,
    warning: issues.filter((i) => i.severity === "warning").length,
    info: issues.filter((i) => i.severity === "info").length,
  };
  const score = Math.max(0, 100 - counts.error * 12 - counts.warning * 5);
  return { score, issues, counts };
}
