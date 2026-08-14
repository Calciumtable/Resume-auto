import { describe, it, expect } from "vitest";
import { toLocalized, pickText, hasText, isEmptyText } from "../localized";

describe("toLocalized", () => {
  it("纯字符串视为中文", () => {
    expect(toLocalized("你好")).toEqual({ zh: "你好" });
  });

  it("对象原样保留", () => {
    expect(toLocalized({ zh: "中", en: "en" })).toEqual({ zh: "中", en: "en" });
  });

  it("null/undefined 返回空对象", () => {
    expect(toLocalized(null)).toEqual({});
    expect(toLocalized(undefined)).toEqual({});
  });
});

describe("pickText", () => {
  it("按语言取值", () => {
    const lt = { zh: "中文", en: "English" };
    expect(pickText(lt, "zh")).toBe("中文");
    expect(pickText(lt, "en")).toBe("English");
  });

  it("缺失时回退到另一语言", () => {
    expect(pickText({ zh: "只有中文" }, "en")).toBe("只有中文");
    expect(pickText({ en: "only en" }, "zh")).toBe("only en");
  });

  it("空值返回空串", () => {
    expect(pickText(null, "zh")).toBe("");
    expect(pickText(undefined, "en")).toBe("");
  });
});

describe("hasText / isEmptyText", () => {
  it("判断是否有内容", () => {
    expect(hasText({ zh: "x" })).toBe(true);
    expect(hasText({})).toBe(false);
    expect(isEmptyText({})).toBe(true);
    expect(isEmptyText(null)).toBe(true);
  });
});
