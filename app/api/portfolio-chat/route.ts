import { NextResponse } from "next/server";

const WEBHOOK_URL =
  process.env.PORTFOLIO_CHAT_WEBHOOK_URL ??
  "https://wac-training.app.n8n.cloud/webhook/mahmoud-portfolio-chat";

export async function POST(req: Request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    let body: { message?: unknown; sessionId?: unknown };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId.trim() : "";

    if (!message || message.length > 500 || !sessionId || sessionId.length > 128) {
      return NextResponse.json({ error: "Invalid chat request" }, { status: 400 });
    }

    const upstream = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, sessionId }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: "Chat request failed" }, { status: 502 });
    }

    const data = await upstream.json();
    if (typeof data?.reply !== "string" || !data.reply.trim()) {
      return NextResponse.json({ error: "Missing chat reply" }, { status: 502 });
    }

    return NextResponse.json({ reply: data.reply.trim() });
  } catch (err) {
    console.error("POST /api/portfolio-chat error:", err);
    return NextResponse.json({ error: "Chat request failed" }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
