/**
 * Mock Provider —— 无 API Key 时使用，返回可预测的演示输出
 * 用于：开发联调、E2E 测试、无网络环境演示
 */

import type { ChatMessage, ChatOptions, LLMProvider } from "../types";

const MOCK_JSON: Record<string, unknown> = {
  basics: {
    name: "张三",
    label: "前端工程师",
    email: "zhangsan@example.com",
    phone: "138-0000-0000",
    location: { city: "北京" },
    summary: { zh: "5 年前端开发经验，专注 React/TypeScript 生态，主导过多个中大型项目。" },
  },
  work: [
    {
      company: "示例科技有限公司",
      position: "高级前端工程师",
      startDate: "2021-06",
      endDate: "至今",
      highlights: [
        { zh: "主导订单系统重构，使用 React + TypeScript，页面性能提升 40%" },
        { zh: "搭建前端工程化体系，构建时间从 5 分钟缩短至 40 秒" },
      ],
    },
    {
      company: "创业公司",
      position: "前端工程师",
      startDate: "2019-03",
      endDate: "2021-05",
      highlights: [{ zh: "从 0 到 1 搭建公司官网与中台系统" }],
    },
  ],
  education: [
    { institution: "示例大学", area: "计算机科学与技术", studyType: "本科", startDate: "2015-09", endDate: "2019-06" },
  ],
  skills: [
    { name: "React", level: "精通" },
    { name: "TypeScript", level: "熟练" },
    { name: "Node.js", level: "熟练" },
  ],
};

export const mockProvider: LLMProvider = {
  name: "mock",
  async chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<string> {
    // 模拟延迟，让 UI 加载态可见
    await new Promise((r) => setTimeout(r, 400));

    const joined = messages.map((m) => m.content).join("\n");

    if (options.json) {
      // 根据管道类型返回不同的 mock 数据
      if (joined.includes("TAILOR")) {
        return JSON.stringify({
          matchedKeywords: ["React", "TypeScript", "微前端", "性能优化"],
          suggestedSummary: {
            zh: "5 年前端开发经验，精通 React/TypeScript，擅长微前端架构与前端性能优化。",
          },
          suggestedHighlights: [
            { zh: "主导微前端架构落地，支撑 6 个业务线并行迭代" },
            { zh: "优化首屏加载，LCP 从 4.2s 降至 1.8s" },
          ],
          suggestedSkills: [
            { name: "微前端", level: "熟练" },
            { name: "性能优化", level: "熟练" },
          ],
        });
      }
      if (joined.includes("POLISH")) {
        return JSON.stringify({
          items: [
            "主导订单系统重构，使用 React + TypeScript 重写核心模块，页面首屏加载性能提升 40%，获团队年度最佳项目",
            "搭建前端工程化体系（CI/CD、代码规范、组件库），构建时间从 5 分钟缩短至 40 秒，团队交付效率翻倍",
          ],
        });
      }
      if (joined.includes("TRANSLATE")) {
        return JSON.stringify({
          basics: {
            name: "Zhang San",
            label: "Frontend Engineer",
            email: "zhangsan@example.com",
            phone: "138-0000-0000",
            location: { city: "Beijing" },
            summary: { zh: "5 年前端开发经验，专注 React/TypeScript 生态，主导过多个中大型项目。", en: "5 years of frontend development experience, focused on the React/TypeScript ecosystem, leading multiple mid-to-large projects." },
          },
          work: [
            {
              company: "Example Tech Co., Ltd.",
              position: "Senior Frontend Engineer",
              startDate: "2021-06",
              endDate: "Present",
              highlights: [
                { zh: "主导订单系统重构", en: "Led the refactoring of the order system using React + TypeScript, improving page performance by 40%" },
              ],
            },
          ],
        });
      }
      if (joined.includes("GENERATE")) {
        return JSON.stringify({
          basics: {
            name: "张三",
            label: "全栈工程师",
            summary: { zh: "3 年全栈开发经验，熟悉 React 与 Node.js，具备完整的项目交付能力。" },
          },
          work: [
            {
              company: "某互联网公司",
              position: "全栈工程师",
              startDate: "2022-01",
              endDate: "至今",
              highlights: [{ zh: "负责核心业务全栈开发，服务 10 万+ 用户" }],
            },
          ],
          skills: [{ name: "React" }, { name: "Node.js" }],
        });
      }
      // PARSE 或默认：整份简历
      return JSON.stringify(MOCK_JSON);
    }

    return "这是 Mock 输出：请配置 API Key 以获得真实的 AI 生成内容。";
  },
};
