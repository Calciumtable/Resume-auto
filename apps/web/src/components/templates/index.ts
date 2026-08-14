import type { ComponentType } from "react";
import type { Resume } from "@resume/schema";
import ModernTemplate from "./ModernTemplate";
import ClassicTemplate from "./ClassicTemplate";
import SidebarTemplate from "./SidebarTemplate";

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  component: ComponentType<{ resume: Resume }>;
}

export const templates: TemplateDefinition[] = [
  {
    id: "modern",
    name: "现代简约",
    description: "渐变头部 + 单栏，ATS 友好",
    component: ModernTemplate,
  },
  {
    id: "classic",
    name: "经典商务",
    description: "居中大标题 + 经典排版，适合打印",
    component: ClassicTemplate,
  },
  {
    id: "sidebar",
    name: "侧栏风格",
    description: "深色侧栏 + 主内容，国内常见风格",
    component: SidebarTemplate,
  },
];

export function getTemplate(id: string): TemplateDefinition {
  return templates.find((t) => t.id === id) ?? templates[0];
}
