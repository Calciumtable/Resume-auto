import { NextResponse } from "next/server";
import { polishHighlights } from "@resume/ai";
import { createPipeContext } from "@/lib/ai-server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { items?: string[]; context?: string; config?: Record<string, string> };
    if (!body.items || body.items.length === 0) {
      return NextResponse.json({ ok: false, error: "没有可润色的内容" }, { status: 400 });
    }
    const ctx = createPipeContext(body.config ?? {});
    const result = await polishHighlights(ctx, {
      items: body.items,
      context: body.context,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
