import { NextResponse } from "next/server";
import { siteUrl } from "../../site";
import { GroqError } from "../../lib/groq";
import { GeminiError } from "../../lib/gemini";
import { CerebrasError } from "../../lib/cerebras";
import { rateLimit, rateLimitHeaders } from "../../lib/rate-limit";
import { normalizeChatResponse } from "../../lib/chat-format";
import { getVaultNotes } from "../../data/generated-knowledge";
import { runBopEngine, type ProviderName } from "../../lib/bop-engine";

export const maxDuration = 60;

function requestId() {
  return crypto.randomUUID().slice(0, 8);
}

function providerStatus(error: unknown) {
  if (error instanceof GroqError || error instanceof GeminiError || error instanceof CerebrasError) {
    return error.status;
  }
  if (error instanceof Error && error.name === "TimeoutError") return 504;
  if (error instanceof Error && error.name === "AbortError") return 499;
  return 500;
}

function logProviderFailures(id: string, failures: Partial<Record<ProviderName, unknown>>) {
  const providers = Object.entries(failures).map(([provider, error]) => ({
    provider,
    status: providerStatus(error),
    type: error instanceof Error ? error.name : typeof error,
  }));
  console.error("Bop AI provider failure", { requestId: id, providers });
  return providers.map(({ provider, status }) => ({ provider, status }));
}

const vaultNotes = getVaultNotes(siteUrl.toString());

export async function POST(request: Request) {
  const id = requestId();
  const requestLimit = await rateLimit(request, {
    namespace: "chat",
    limit: 10,
    windowSeconds: 60,
  });
  if (!requestLimit.allowed) {
    return NextResponse.json({
      error: `Bop AI's message limit was reached. Please try again in ${requestLimit.retryAfter} seconds.`,
      code: "AI_RATE_LIMITED",
      requestId: id,
    }, { status: 429, headers: rateLimitHeaders(requestLimit) });
  }
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY)?.trim();
  const cerebrasKey = process.env.CEREBRAS_API_KEY?.trim();
  let body: { messages?: Array<{ role?: string; content?: string }> };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const messages = body && Array.isArray(body.messages) ? body.messages : [];
  const sanitizedMessages = messages
    .filter(
      (message): message is { role: "user" | "assistant"; content: string } =>
        message != null && (message.role === "user" || message.role === "assistant") && typeof message.content === "string" && message.content.trim().length > 0,
    )
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, 1500),
    }));

  if (!sanitizedMessages.length || sanitizedMessages.at(-1)?.role !== "user") {
    return NextResponse.json({ error: "Please ask about Mar Kevin's resume, experience, projects, skills, or contact details." }, { status: 400 });
  }

  if (!groqKey && !geminiKey && !cerebrasKey) {
    console.error("Bop AI is not configured", { requestId: id });
    return NextResponse.json({
      error: "Bop AI is not configured in this deployment.",
      code: "AI_NOT_CONFIGURED",
      requestId: id,
    }, { status: 503 });
  }

  const outcome = await runBopEngine({
    notes: vaultNotes,
    messages: sanitizedMessages,
    keys: {
      gemini: geminiKey,
      groq: groqKey,
      cerebras: cerebrasKey,
    },
    requestSignal: request.signal,
  });

  if (outcome.status === "blocked") {
    return NextResponse.json({ error: "Bop AI cannot help with that request. Please ask a portfolio-related question." }, { status: 422 });
  }

  if (outcome.status === "success") {
    return NextResponse.json({
      message: normalizeChatResponse(outcome.message),
      source: outcome.provider,
      sources: outcome.sources,
      sourceLabel: outcome.sourceLabel,
    });
  }

  const failureList = Object.values(outcome.failures);
  const rateLimited = failureList.some(
    (error) => (error instanceof GroqError || error instanceof GeminiError || error instanceof CerebrasError) && error.status === 429,
  );
  const providerFailure = failureList.some(
    (error) => error instanceof GroqError || error instanceof GeminiError || error instanceof CerebrasError,
  );
  const message = rateLimited
    ? "Bop AI is receiving too many requests right now. Please try again in a moment."
    : "Bop AI could not answer right now. Please try again shortly.";
  const providers = logProviderFailures(id, outcome.failures);
  return NextResponse.json({
    error: message,
    code: rateLimited ? "AI_RATE_LIMITED" : providerFailure ? "AI_PROVIDERS_FAILED" : "AI_RUNTIME_ERROR",
    requestId: id,
    providers,
  }, { status: providerFailure ? 502 : 500 });
}
