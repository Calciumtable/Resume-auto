# Resume Auto — 自动简历生成器

AI 驱动的**中英双语**简历生成网站：通过表单 / 粘贴旧简历 / 自然语言要点输入经历，AI 自动生成结构化、**ATS 友好**的专业简历，实时预览并一键导出 PDF / JSON。

## ✨ 功能特性

| 模块 | 说明 |
|---|---|
| 📝 多方式输入 | 分步表单、粘贴旧简历 AI 解析、自然语言要点 AI 生成 |
| 🤖 5 条 AI 管道 | 解析 / 生成 / 润色 / JD 岗位定制 / 中英互译 |
| 🌐 双语一等公民 | `LocalizedText` 数据模型，中英文实时切换，翻译无损 merge |
| 🖥️ 3 套模板 | 现代简约 / 经典商务 / 侧栏风格 |
| 📊 ATS 自检 | 本地规则引擎（无需 LLM）：完整性 / 格式 / 量化 / 动词开头 / 一页纸 |
| 📄 导出 | PDF（浏览器打印，中文字体系统渲染）、JSON（数据迁移） |
| 🔌 LLM 可插拔 | DeepSeek（默认）/ Kimi / 智谱 GLM / Claude / OpenAI / 通义 / 自定义端点 / 本地 Ollama / Mock |
| 🔒 隐私优先 | 数据仅存 localStorage，Key 仅存本地浏览器 |

## 🛠️ 技术栈

- **前端/后端**：Next.js 15 (App Router) + TypeScript + Tailwind CSS v4
- **状态**：Zustand（localStorage 持久化）
- **校验**：Zod（AI 输出安全网）
- **测试**：Vitest
- **Monorepo**：pnpm workspace

## 🚀 快速开始

### 环境要求
- Node.js ≥ 20
- pnpm ≥ 9

### 本地开发

```bash
pnpm install        # 安装依赖
pnpm dev            # 启动开发服务器 → http://localhost:3000
```

### 运行测试

```bash
pnpm test           # Vitest 单元测试（32 个用例）
```

### 配置 AI

在页面 **✨ AI 助手 → AI 设置** 中选择服务商并填入 API Key（Key 仅保存在本地浏览器）：

- **DeepSeek**（推荐）：中文能力强、价格低 → https://platform.deepseek.com
- **Kimi（Moonshot）**：长文本能力强 → https://platform.moonshot.cn
- **智谱 GLM**：`glm-4-flash` 有免费额度 → https://open.bigmodel.cn
- **Claude（Anthropic）**：英文表达地道 → https://console.anthropic.com
- OpenAI / 通义千问：填写对应 Key
- **自定义端点**：任何 OpenAI 兼容接口（OpenRouter / 硅基流动 / 千帆 / vLLM…），填 Base URL + 模型名
- 本地 Ollama：无需 Key，需本地启动 `ollama serve`
- **Mock 模式**：不调 API，使用演示数据体验全流程（默认）

> 说明：MVP 阶段 Key 由前端传入服务端转发（仅用于请求 LLM）。生产部署建议改为服务端环境变量 + 用户体系。

## 📁 项目结构

```
Resume-auto/
├── apps/
│   └── web/                 # Next.js 应用（页面 + API routes）
│       ├── src/app/         # 路由：/editor、/api/ai/*
│       ├── src/components/  # 编辑器表单 / 模板 / AI 面板 / ATS 报告
│       ├── src/store/       # Zustand（简历数据 + AI 配置）
│       └── src/lib/         # 导出、示例数据、AI 客户端/服务端封装
├── packages/
│   ├── schema/              # JSON Resume 扩展数据模型 + Zod 校验
│   ├── ai/                  # LLM 抽象层 + 5 条 AI 管道
│   └── ats/                 # ATS 检查规则引擎
├── md/                      # 开发文档（方案、进度）
└── vitest.config.ts         # 测试配置
```

## 🐳 Docker 部署

```bash
docker compose up -d --build
# → http://localhost:3000
```

生产镜像：Node 22 slim + Next.js standalone 输出。

## 🗺️ 路线图

- [x] Phase 0：技术验证（monorepo、schema、PDF 中文字体）
- [x] Phase 1：MVP 纯前端（表单 → 预览 → PDF 导出）
- [x] Phase 2：AI 核心（LLM 抽象层 + 5 条管道）
- [x] Phase 3：打磨（ATS 自检、第 3 模板、JSON 导出、示例）
- [ ] Phase 4：上线（Docker 部署 ✅、流式输出、用户系统、云存储）

## 📄 文档

开发方案与进度记录见 [md/开发方案.md](md/开发方案.md)。

## ⚠️ 已知说明

- PDF 导出使用浏览器打印（Ctrl/Cmd+P → 另存为 PDF），中文字体由操作系统提供
- 真实 AI 生成质量依赖所选模型；内容生成遵循"不编造经历"约束，请审阅后再应用
