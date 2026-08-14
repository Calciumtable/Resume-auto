"use client";

/**
 * PDF 导出 —— 浏览器打印方案
 *
 * 原理：触发 window.print()，配合 globals.css 中的 @media print 规则，
 * 打印视图中仅显示标记为 .print-area 的简历纸张。
 * 中文字体由操作系统提供（PingFang SC / Microsoft YaHei），浏览器
 * "另存为 PDF" 时自动嵌入，无需服务端字体文件。
 */

export function exportPdf(fileName = "resume.pdf") {
  // 记录原标题，导出后恢复
  const originalTitle = document.title;
  document.title = fileName.replace(/\.pdf$/i, "");

  // 某些浏览器需要一点延迟让 print 样式生效
  setTimeout(() => {
    window.print();
    document.title = originalTitle;
  }, 50);
}
