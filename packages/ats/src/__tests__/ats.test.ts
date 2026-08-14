import { describe, it, expect } from "vitest";
import { emptyResume } from "@resume/schema";
import { runAtsCheck } from "../index";

function baseResume() {
  const r = emptyResume();
  r.basics = {
    name: "张三",
    label: "前端工程师",
    email: "zhangsan@example.com",
    phone: "13800000000",
    location: { city: "北京" },
    summary: { zh: "5 年前端开发经验，专注 React/TypeScript，主导过多个中大型项目的前端架构与性能优化。" },
  };
  r.work = [
    {
      company: "云启科技",
      position: "高级前端工程师",
      startDate: "2021-06",
      endDate: "至今",
      highlights: [{ zh: "主导订单系统重构，性能提升 57%" }],
    },
  ];
  r.skills = [{ name: "React" }, { name: "TypeScript" }];
  return r;
}

describe("runAtsCheck", () => {
  it("空简历：多项必须修复（error）", () => {
    const report = runAtsCheck(emptyResume());
    expect(report.counts.error).toBeGreaterThanOrEqual(2); // 缺姓名 + 缺联系方式
    expect(report.score).toBeLessThan(80);
    expect(report.issues.some((i) => i.id === "name-missing")).toBe(true);
    expect(report.issues.some((i) => i.id === "contact-missing")).toBe(true);
  });

  it("完整中文简历：高分且无 error", () => {
    const report = runAtsCheck(baseResume());
    expect(report.counts.error).toBe(0);
    expect(report.score).toBeGreaterThanOrEqual(80);
  });

  it("邮箱格式错误被标记", () => {
    const r = baseResume();
    r.basics.email = "not-an-email";
    const report = runAtsCheck(r);
    expect(report.issues.some((i) => i.id === "email-format")).toBe(true);
  });

  it("日期格式不规范被标记", () => {
    const r = baseResume();
    r.work[0].startDate = "2021年6月";
    const report = runAtsCheck(r);
    expect(report.issues.some((i) => i.id === "work-0-date0")).toBe(true);
  });

  it("英文简历：非动词开头被提示", () => {
    const r = baseResume();
    r.meta.language = "en";
    r.work[0].highlights = [{ en: "The order system was refactored" }];
    const report = runAtsCheck(r);
    expect(report.issues.some((i) => i.id?.startsWith("verb-"))).toBe(true);
  });

  it("英文简历：动词开头不提示", () => {
    const r = baseResume();
    r.meta.language = "en";
    r.work[0].highlights = [{ en: "Led the order system refactoring, improving performance by 57%" }];
    const report = runAtsCheck(r);
    expect(report.issues.some((i) => i.id?.startsWith("verb-"))).toBe(false);
  });

  it("亮点缺少量化数据被提示", () => {
    const r = baseResume();
    r.work[0].highlights = [{ zh: "负责订单系统的日常开发维护" }];
    const report = runAtsCheck(r);
    expect(report.issues.some((i) => i.id?.startsWith("quant-"))).toBe(true);
  });

  it("无经历时提示", () => {
    const r = baseResume();
    r.work = [];
    const report = runAtsCheck(r);
    expect(report.issues.some((i) => i.id === "experience-empty")).toBe(true);
  });

  it("score 为 0-100 闭区间", () => {
    const worst = runAtsCheck(emptyResume());
    const best = runAtsCheck(baseResume());
    expect(worst.score).toBeGreaterThanOrEqual(0);
    expect(best.score).toBeLessThanOrEqual(100);
  });
});
