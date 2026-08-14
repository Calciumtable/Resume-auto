"use client";

/**
 * JSON 导出 —— 下载简历数据（JSON Resume 兼容格式）
 * 用于数据备份/迁移，导出时剥离 meta（模板、语言等渲染信息）
 */

import type { Resume } from "@resume/schema";

export function exportJson(resume: Resume) {
  // 剥离 meta 字段，输出纯简历数据
  const { meta: _meta, ...data } = resume;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${data.basics.name || "resume"}.resume.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
