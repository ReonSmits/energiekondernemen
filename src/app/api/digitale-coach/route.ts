import { getCurrentUser } from "@/lib/auth";
import { runCoachTurn, type ChatEvent } from "@/lib/ai/chat";
import { aiEnabled, aiLive } from "@/lib/ai/client";
import { runDemoTurn } from "@/lib/ai/demo-coach";

export const dynamic = "force-dynamic";

/** Streamt een antwoord van de digitale coach als regels JSON (één gebeurtenis per regel). */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Niet ingelogd", { status: 401 });
  if (!user.consentAt) return new Response("Eerst akkoord met de privacyverklaring", { status: 403 });
  if (!aiEnabled(user)) return new Response("De digitale coach staat uit", { status: 503 });
  if (!user.aiConsentAt) return new Response("Geen toestemming", { status: 403 });

  const body = (await request.json().catch(() => null)) as { message?: unknown } | null;
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 4000) : "";
  if (!message) return new Response("Leeg bericht", { status: 400 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: ChatEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      await (aiLive() ? runCoachTurn : runDemoTurn)(user, message, emit);
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
