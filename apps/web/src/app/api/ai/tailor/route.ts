import { NextResponse } from "next/server";
import { tailorToJob, type TailorInput } from "@resume/ai";
import { createPipeContext } from "@/lib/ai-server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      resume?: TailorInput["resume"];
      jd?: string;
      language?: "zh" | "en";
      config?: Record<string, string>;
    };
    if (!body.jd?.trim()) {
      return NextResponse.json({ ok: false, error: "请先粘贴岗位 JD" }, { status: 400 });
    }
    if (!body.resume) {
      return NextResponse.json({ ok: false, error: "缺少简历数据" }, { status: 400 });
    }
    const ctx = createPipeContext(body.config ?? {});
    const result = await tailorToJob(ctx, {
      resume: body.resume,
      jd: body.jd,
      language: body.language ?? "zh",
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
