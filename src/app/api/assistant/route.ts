import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { buildSystemPrompt, rateLimit } from "@/lib/assistant";
import { getUser } from "@/lib/auth";
import { env } from "@/lib/env";

export const maxDuration = 60;

const schema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(40),
  path: z.string().max(300).default("/"),
});

const text = (msg: string, status: number) =>
  new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/** Streams the assistant's answer as plain text chunks. */
export async function POST(req: Request) {
  if (!env.anthropicApiKey) return text("Ο βοηθός δεν είναι διαθέσιμος αυτή τη στιγμή.", 503);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return text("Μη έγκυρο μήνυμα.", 400);

  const user = await getUser();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const allowed = user ? rateLimit(`u:${user.id}`, 40) : rateLimit(`ip:${ip}`, 12);
  if (!allowed) return text("Στείλατε πολλά μηνύματα σε λίγο χρόνο. Δοκιμάστε ξανά σε λίγα λεπτά.", 429);

  // Keep the last turns only, and make sure the conversation starts with the user.
  let messages = parsed.data.messages.slice(-20);
  while (messages.length && messages[0].role !== "user") messages = messages.slice(1);
  if (!messages.length || messages[messages.length - 1].role !== "user") return text("Μη έγκυρο μήνυμα.", 400);

  const system = await buildSystemPrompt(user, parsed.data.path);
  const client = new Anthropic({ apiKey: env.anthropicApiKey });

  const stream = client.messages.stream(
    { model: env.assistantModel, max_tokens: 1200, system, messages },
    { signal: req.signal },
  );

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (e) {
        if (!req.signal.aborted) {
          console.error("assistant error", e);
          controller.enqueue(encoder.encode("\n\n_Κάτι πήγε στραβά. Δοκιμάστε ξανά σε λίγο._"));
        }
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
