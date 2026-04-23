import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { ipFromHeaders } from "@/lib/client-ip";
import { check, POLICIES } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type MessageEntry = { who: "you" | "kai"; text: string; at: number };

type RequestBody = {
  messageHistory?: MessageEntry[];
  pushbackCount?: number;
  userName?: string;
  kaiName?: string;
};

const QUESTION_TYPES = [
  "META",
  "CHALLENGING",
  "CLARIFYING",
  "EXPLORATORY",
  "FACTUAL",
] as const;

function buildTranscript(history: MessageEntry[]): string {
  return history
    .map((m) => `${m.who === "you" ? "STUDENT" : "KAI"}: ${m.text}`)
    .join("\n");
}

function emptyScorecard(userName: string) {
  return {
    questionsAsked: 0,
    questionBreakdown: {
      META: 0,
      CHALLENGING: 0,
      CLARIFYING: 0,
      EXPLORATORY: 0,
      FACTUAL: 0,
    },
    bestQuestion: {
      text: "",
      type: "EXPLORATORY",
      note: `${userName || "You"} didn't ask a question this time — that's okay. Questions grow with practice.`,
    },
    whatTookCourage: "Showing up and starting a conversation is itself a kind of courage.",
    tryTomorrow: "Next time, try asking one thing you're genuinely curious about.",
    mindChanged: 0,
  };
}

export async function POST(req: Request) {
  const limit = check(`scorecard:${ipFromHeaders(req.headers)}`, POLICIES.scorecard);
  if (!limit.ok) {
    const retryAfter = Math.ceil(limit.retryAfterMs / 1000);
    return NextResponse.json(
      { error: "You're going a bit fast — please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 },
    );
  }

  let body: RequestBody;
  try {
    body = (await req.json()) as RequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const messageHistory = Array.isArray(body.messageHistory)
    ? body.messageHistory
    : [];
  const pushbackCount = Number.isFinite(body.pushbackCount)
    ? (body.pushbackCount as number)
    : 0;
  const userName = (body.userName || "").trim();
  const kaiName = (body.kaiName || "Kai").trim();

  // Nothing the student said — don't spend a Claude call on it.
  const userTurns = messageHistory.filter((m) => m.who === "you");
  if (userTurns.length === 0) {
    return NextResponse.json(emptyScorecard(userName));
  }

  const transcript = buildTranscript(messageHistory);

  const system = [
    "You analyze short voice conversations between a 9–13 year-old student and a voice friend named Kai (the user may have renamed Kai).",
    "The goal is NOT to grade the student. The goal is to reflect back what took intellectual courage and celebrate the best question they asked.",
    "You must return ONLY a single JSON object with no prose before or after — not even a code fence.",
    "",
    "Question types:",
    "- META: questions about how thinking/learning/conversations work (e.g. 'why do I get nervous when I'm wrong?').",
    "- CHALLENGING: pushes back on something Kai said, disagrees, or offers an alternative view.",
    "- CLARIFYING: asks Kai to explain, define, or give an example.",
    "- EXPLORATORY: opens a new direction, asks 'what if', wonders out loud.",
    "- FACTUAL: asks for a plain fact.",
    "",
    "Return this exact shape:",
    "{",
    '  "questionsAsked": <integer — only count questions the STUDENT asked>,',
    '  "questionBreakdown": { "META": n, "CHALLENGING": n, "CLARIFYING": n, "EXPLORATORY": n, "FACTUAL": n },',
    '  "bestQuestion": { "text": "<the student\'s exact words, verbatim>", "type": "<one of the 5 types>", "note": "<one short sentence, warm, second-person — why this question took courage or was interesting>" },',
    '  "whatTookCourage": "<one sentence, second-person — point at a specific moment, not a generic compliment>",',
    '  "tryTomorrow": "<one sentence, second-person — a small, concrete, kind suggestion grounded in THIS conversation>",',
    '  "mindChanged": <0 or 1 — 1 if the student clearly updated their view mid-conversation>',
    "}",
  ].join("\n");

  const userPrompt = [
    `Student name: ${userName || "(not provided)"}`,
    `Voice friend name: ${kaiName}`,
    `Pushback count (regex-detected, advisory only — use your own judgment): ${pushbackCount}`,
    "",
    "Transcript:",
    "---",
    transcript,
    "---",
    "",
    "Return ONLY the JSON object.",
  ].join("\n");

  const client = new Anthropic({ apiKey });

  let rawText: string;
  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system,
      messages: [{ role: "user", content: userPrompt }],
    });
    const textBlock = response.content.find(
      (b): b is Anthropic.TextBlock => b.type === "text",
    );
    rawText = textBlock?.text ?? "";
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `Claude API error ${err.status}` },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: "Unexpected error calling Claude" },
      { status: 500 },
    );
  }

  // Extract the JSON object — guard against leading/trailing prose.
  const start = rawText.indexOf("{");
  const end = rawText.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    return NextResponse.json(
      { error: "Model did not return JSON" },
      { status: 502 },
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText.slice(start, end + 1));
  } catch {
    return NextResponse.json(
      { error: "Model returned invalid JSON" },
      { status: 502 },
    );
  }

  // Light normalization so the client can render without defensive guards.
  const obj = parsed as Record<string, unknown>;
  const breakdownIn = (obj.questionBreakdown ?? {}) as Record<string, unknown>;
  const breakdown = Object.fromEntries(
    QUESTION_TYPES.map((t) => [
      t,
      Number.isFinite(breakdownIn[t]) ? (breakdownIn[t] as number) : 0,
    ]),
  );
  const bestIn = (obj.bestQuestion ?? {}) as Record<string, unknown>;
  const bestType =
    typeof bestIn.type === "string" &&
    (QUESTION_TYPES as readonly string[]).includes(bestIn.type)
      ? (bestIn.type as string)
      : "EXPLORATORY";

  return NextResponse.json({
    questionsAsked: Number.isFinite(obj.questionsAsked)
      ? (obj.questionsAsked as number)
      : userTurns.length,
    questionBreakdown: breakdown,
    bestQuestion: {
      text: typeof bestIn.text === "string" ? bestIn.text : "",
      type: bestType,
      note: typeof bestIn.note === "string" ? bestIn.note : "",
    },
    whatTookCourage:
      typeof obj.whatTookCourage === "string" ? obj.whatTookCourage : "",
    tryTomorrow: typeof obj.tryTomorrow === "string" ? obj.tryTomorrow : "",
    mindChanged: obj.mindChanged === 1 ? 1 : 0,
  });
}
