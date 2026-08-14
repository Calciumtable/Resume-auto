import type { Resume } from "@resume/schema";

/**
 * 示例简历 —— 一键填充，用于演示和测试 AI 管道
 */
export function sampleResume(): Resume {
  return {
    schema: "resume-auto/1",
    basics: {
      name: "张三",
      label: "高级前端工程师",
      email: "zhangsan@example.com",
      phone: "138-0000-0000",
      location: { city: "北京" },
      url: "https://github.com/zhangsan",
      summary: {
        zh: "5 年前端开发经验，专注 React/TypeScript 生态，主导过多个中大型项目的前端架构与性能优化，具备完整的前端工程化落地经验。",
        en: "5 years of frontend development experience, focused on the React/TypeScript ecosystem, leading frontend architecture and performance optimization for multiple mid-to-large projects.",
      },
      profiles: [{ network: "GitHub", username: "zhangsan", url: "https://github.com/zhangsan" }],
    },
    work: [
      {
        company: "云启科技",
        position: "高级前端工程师",
        startDate: "2021-06",
        endDate: "至今",
        highlights: [
          {
            zh: "主导订单系统前端重构，采用 React + TypeScript + Zustand，首屏加载时间从 4.2s 降至 1.8s，性能提升 57%",
            en: "Led the frontend refactoring of the order system with React + TypeScript + Zustand, cutting first-paint from 4.2s to 1.8s",
          },
          {
            zh: "搭建前端工程化体系（CI/CD、ESLint、组件库、微前端），构建时间从 5 分钟缩短至 40 秒，支撑 6 个业务线并行迭代",
            en: "Established a frontend engineering system (CI/CD, ESLint, component library, micro-frontend), reducing build time from 5 min to 40s",
          },
        ],
      },
      {
        company: "蓝海网络",
        position: "前端工程师",
        startDate: "2019-03",
        endDate: "2021-05",
        highlights: [
          {
            zh: "从 0 到 1 搭建官网与运营后台，服务 10 万+ 注册用户",
            en: "Built the official website and admin dashboard from scratch, serving 100k+ registered users",
          },
          {
            zh: "推动团队引入 TypeScript 与单元测试，线上 Bug 率下降 30%",
            en: "Championed TypeScript and unit testing adoption, reducing production bugs by 30%",
          },
        ],
      },
    ],
    education: [
      {
        institution: "北京理工大学",
        area: "计算机科学与技术",
        studyType: "本科",
        startDate: "2015-09",
        endDate: "2019-06",
        score: "3.6/4.0",
      },
    ],
    skills: [
      { name: "React / Next.js", level: "精通" },
      { name: "TypeScript", level: "精通" },
      { name: "Node.js", level: "熟练" },
      { name: "微前端", level: "熟练" },
      { name: "性能优化", level: "熟练" },
    ],
    projects: [
      {
        name: "Resume Auto（本网站）",
        description: {
          zh: "AI 驱动的中英双语简历生成器：结构化数据模型 + LLM 生成管道 + 多模板渲染",
          en: "AI-driven bilingual resume generator: structured data model + LLM pipelines + multi-template rendering",
        },
        startDate: "2025-06",
        endDate: "至今",
        highlights: [
          {
            zh: "设计 JSON Resume 扩展数据模型，LocalizedText 实现中英双语一等公民",
            en: "Designed an extended JSON Resume data model with first-class bilingual support",
          },
          {
            zh: "实现可插拔 LLM 抽象层与 5 条 AI 管道（解析/生成/润色/定制/翻译），Zod 校验 + 自动重试",
            en: "Implemented a pluggable LLM abstraction with 5 AI pipelines, validated with Zod and auto-retry",
          },
        ],
        keywords: [
          { zh: "Next.js" },
          { zh: "TypeScript" },
          { zh: "Zustand" },
          { zh: "Tailwind CSS" },
        ],
      },
    ],
    awards: [],
    certificates: [],
    languages: [
      { language: "中文", fluency: "母语" },
      { language: "English", fluency: "CET-6，工作交流" },
    ],
    interests: [],
    references: [],
    custom: [],
    meta: {
      template: "modern",
      language: "zh",
      updatedAt: new Date().toISOString(),
      hasAiGenerated: false,
    },
  };
}
