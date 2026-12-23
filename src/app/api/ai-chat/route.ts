import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const LEGACY_AGENT_API_URL = "https://wal-ai-agent.vercel.app/api/chat";
const MAX_REQUEST_BYTES = 64_000;
const MAX_RECEIVED_MESSAGES = 50;
const MAX_MESSAGE_CHARS = 2_000;

type ChatMessage = {
  role: "assistant" | "user";
  content: string;
};

type ChatRequestBody = {
  message?: string;
  visitorToken?: string;
  conversationKey?: string;
  messages?: ChatMessage[];
  attribution?: {
    utmSource?: string | null;
    utmMedium?: string | null;
    utmCampaign?: string | null;
    utmTerm?: string | null;
  };
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function prepareMessages(body: ChatRequestBody): ChatMessage[] | null {
  if (Array.isArray(body.messages)) {
    if (!body.messages.length || body.messages.length > MAX_RECEIVED_MESSAGES) {
      return null;
    }

    for (const item of body.messages) {
      if (
        !item ||
        (item.role !== "assistant" && item.role !== "user") ||
        typeof item.content !== "string" ||
        !item.content.trim() ||
        item.content.length > MAX_MESSAGE_CHARS
      ) {
        return null;
      }
    }

    return body.messages.at(-1)?.role === "user" ? body.messages : null;
  }

  const message = body.message?.trim();
  return message && message.length <= MAX_MESSAGE_CHARS
    ? [{ role: "user", content: message }]
    : null;
}

async function callLegacyAgent(message: string, visitorToken?: string) {
  const response = await fetch(LEGACY_AGENT_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, visitorToken: visitorToken || undefined }),
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });

  const data: unknown = await response.json();
  if (!response.ok || !data || typeof data !== "object") {
    throw new Error(`Legacy agent returned ${response.status}.`);
  }

  return data as {
    reply?: unknown;
    visitorToken?: unknown;
    memoriesUpdated?: unknown;
    leadCreated?: unknown;
    quoteJustRequested?: unknown;
    humanHandoffJustRequested?: unknown;
  };
}

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return jsonResponse(
      { status: "invalid_message", error: "A conversa enviada é muito grande." },
      413,
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse(
      { status: "invalid_message", error: "Não foi possível ler a mensagem." },
      400,
    );
  }

  if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
    return jsonResponse(
      { status: "invalid_message", error: "A conversa enviada é muito grande." },
      413,
    );
  }

  let body: ChatRequestBody;
  try {
    body = JSON.parse(rawBody) as ChatRequestBody;
  } catch {
    return jsonResponse(
      { status: "invalid_message", error: "Não foi possível ler a mensagem." },
      400,
    );
  }

  const messages = prepareMessages(body);
  const latestMessage = messages?.at(-1)?.content.trim();
  if (!messages || !latestMessage) {
    return jsonResponse(
      { status: "invalid_message", error: "Mensagem vazia ou inválida." },
      400,
    );
  }

  const conversationKey = body.conversationKey?.trim() || body.visitorToken?.trim();
  if (!conversationKey || !UUID_PATTERN.test(conversationKey)) {
    return jsonResponse(
      { status: "invalid_conversation", error: "Não foi possível identificar a conversa." },
      400,
    );
  }

  try {
    const data = await callLegacyAgent(latestMessage, conversationKey);
    if (typeof data.reply !== "string" || !data.reply.trim()) {
      throw new Error("Legacy agent returned an invalid reply.");
    }

    return jsonResponse({
      status: "ok",
      reply: data.reply,
      visitorToken:
        typeof data.visitorToken === "string" ? data.visitorToken : conversationKey,
      memoriesUpdated:
        typeof data.memoriesUpdated === "number" ? data.memoriesUpdated : 0,
      leadCreated: data.leadCreated === true,
      quoteJustRequested: data.quoteJustRequested === true,
      humanHandoffJustRequested: data.humanHandoffJustRequested === true,
    });
  } catch {
    console.error("AI chat bridge request failed.");
    return jsonResponse(
      { status: "error", error: "Não foi possível conectar ao assistente." },
      502,
    );
  }
}
