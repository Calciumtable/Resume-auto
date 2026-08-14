import { NextResponse } from "next/server";
import { parseResume } from "@resume/ai";
import { createPipeContext } from "@/lib/ai-server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string; language?: "zh" | "en"; config?: Record<string, string> };
    if (!body.text?.trim()) {
      return NextResponse.json({ ok: false, error: "请先粘贴简历文本" }, { status: 400 });
    }
    const ctx = createPipeContext(body.config ?? {});
    const result = await parseResume(ctx, {
      text: body.text,
      language: body.language ?? "zh",
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
