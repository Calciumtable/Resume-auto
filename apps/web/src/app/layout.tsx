import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resume Auto - 自动简历生成器",
  description: "AI 驱动的中英双语简历生成器：输入经历，自动生成 ATS 友好的专业简历并导出 PDF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
