import { describe, it, expect } from "vitest";
import { emptyResume, type Resume } from "@resume/schema";
import { mockProvider } from "../providers";
import { parseJsonLoose, sanitizeForSchema } from "../types";
import { parseResume } from "../pipes/parse";
import { generateResume } from "../pipes/generate";
import { polishHighlights } from "../pipes/polish";
import { tailorToJob } from "../pipes/tailor";
import { translateResume, mergeTranslated } from "../pipes/translate";

const ctx = { provider: mockProvider };

describe("parseJsonLoose", () => {
  it("解析纯 JSON", () => {
    expect(parseJsonLoose('{"a":1}')).toEqual({ a: 1 });
  });

  it("解析 markdown 包裹", () => {
    expect(parseJsonLoose('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it("容忍前后杂文", () => {
    expect(parseJsonLoose('结果如下：\n{"a":1}\n以上就是。')).toEqual({ a: 1 });
  });
});

describe("sanitizeForSchema", () => {
  it("递归删除 null", () => {
    expect(sanitizeForSchema({ a: null, b: [null, { c: null, d: 1 }], e: "" })).toEqual({
      b: [{ d: 1 }],
      e: "",
    });
  });
});

describe("AI 管道（Mock Provider 全链路）", () => {
  it("parseResume：返回完整结构", async () => {
    const r = await parseResume(ctx, { text: "张三，前端工程师", language: "zh" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.schema).toBe("resume-auto/1");
      expect(Array.isArray(r.data.work)).toBe(true);
      expect(r.data.basics.name).toBeTruthy();
    }
  });

  it("generateResume：返回完整结构", async () => {
    const r = await generateResume(ctx, { points: "张三 全栈 3 年经验", language: "zh" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.meta.template).toBeTruthy();
      expect(r.data.skills.length).toBeGreaterThan(0);
    }
  });

  it("polishHighlights：条目数与输入一致", async () => {
    const r = await polishHighlights(ctx, { items: ["主导重构", "搭建工程化"] });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.items.length).toBe(2);
    }
  });

  it("tailorToJob：返回关键词与建议", async () => {
    const r = await tailorToJob(ctx, {
      resume: emptyResume(),
      jd: "需要精通 React",
      language: "zh",
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.matchedKeywords.length).toBeGreaterThan(0);
      expect(r.data.suggestedHighlights.length).toBeGreaterThan(0);
    }
  });

  it("translateResume：返回翻译结果", async () => {
    const resume = emptyResume();
    resume.basics.summary = { zh: "5 年经验" };
    const r = await translateResume(ctx, { resume, targetLang: "en" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.basics?.summary).toBeTruthy();
    }
  });
});

describe("mergeTranslated", () => {
  it("填充目标语言，保留原语言", () => {
    const base = emptyResume();
    base.basics.summary = { zh: "中文简介" };
    base.work = [
      {
        company: "ACME",
        position: "FE",
        highlights: [{ zh: "中文亮点" }],
      },
    ];

    const translated = {
      basics: { summary: { zh: "中文简介", en: "English summary" } },
      work: [{ highlights: [{ zh: "中文亮点", en: "English highlight" }] }],
    };

    const merged = mergeTranslated(base, translated, "en");
    expect(merged.basics.summary?.zh).toBe("中文简介");
    expect(merged.basics.summary?.en).toBe("English summary");
    expect(merged.work[0].highlights?.[0]?.zh).toBe("中文亮点");
    expect(merged.work[0].highlights?.[0]?.en).toBe("English highlight");
  });

  it("翻译字段缺失时保留原样", () => {
    const base = emptyResume();
    base.basics.summary = { zh: "只有中文" };
    const merged = mergeTranslated(base, {}, "en");
    expect(merged.basics.summary?.zh).toBe("只有中文");
  });
});
