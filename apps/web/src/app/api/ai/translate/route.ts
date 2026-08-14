import { NextResponse } from "next/server";
import { translateResume, mergeTranslated, type TranslateInput } from "@resume/ai";
import { createPipeContext } from "@/lib/ai-server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      resume?: TranslateInput["resume"];
      targetLang?: "zh" | "en";
      config?: Record<string, string>;
    };
    if (!body.resume) {
      return NextResponse.json({ ok: false, error: "缺少简历数据" }, { status: 400 });
    }
    const targetLang = body.targetLang ?? "en";
    const ctx = createPipeContext(body.config ?? {});
    const result = await translateResume(ctx, { resume: body.resume, targetLang });
    if (result.ok) {
      // merge 进原简历并返回，前端直接应用
      const merged = mergeTranslated(body.resume, result.data, targetLang);
      return NextResponse.json({ ok: true, data: merged });
    }
    return NextResponse.json(result, { status: 500 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
