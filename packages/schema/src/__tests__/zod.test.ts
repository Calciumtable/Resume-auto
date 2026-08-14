import { describe, it, expect } from "vitest";
import { resumeSchema, resumeWorkSchema } from "../zod";

describe("resumeSchema", () => {
  it("空输入也能通过（所有模块有默认值）", () => {
    const result = resumeSchema.safeParse({ basics: { name: "张三" } });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.schema).toBe("resume-auto/1");
      expect(result.data.work).toEqual([]);
      expect(result.data.meta.template).toBe("modern");
    }
  });

  it("缺少姓名时报错", () => {
    const result = resumeSchema.safeParse({ basics: {} });
    expect(result.success).toBe(false);
  });

  it("接受双语 LocalizedText", () => {
    const result = resumeSchema.safeParse({
      basics: {
        name: "张三",
        summary: { zh: "中文简介", en: "English summary" },
      },
      work: [
        {
          company: "ACME",
          position: "FE",
          highlights: ["中文亮点", { zh: "双语", en: "bilingual" }],
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("校验失败时给出具体路径", () => {
    const result = resumeSchema.safeParse({
      basics: { name: "x" },
      work: [{ company: "", position: "" }],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("work.0.company");
    }
  });
});

describe("resumeWorkSchema", () => {
  it("需要公司和职位", () => {
    expect(resumeWorkSchema.safeParse({ company: "A", position: "B" }).success).toBe(true);
    expect(resumeWorkSchema.safeParse({ company: "A" }).success).toBe(false);
  });
});
