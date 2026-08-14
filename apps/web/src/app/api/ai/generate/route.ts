import { NextResponse } from "next/server";
import { generateResume } from "@resume/ai";
import { createPipeContext } from "@/lib/ai-server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { points?: string; language?: "zh" | "en"; config?: Record<string, string> };
    if (!body.points?.trim()) {
      return NextResponse.json({ ok: false, error: "请先输入你的经历要点" }, { status: 400 });
    }
    const ctx = createPipeContext(body.config ?? {});
    const result = await generateResume(ctx, {
      points: body.points,
      language: body.language ?? "zh",
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
