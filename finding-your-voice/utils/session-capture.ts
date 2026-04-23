"use client";

// Session capture: pushback detection, localStorage handoff between /session
// and /scorecard, and scorecard response caching. The pipeline is intentionally
// device-local — the only network leg is the one /api/scorecard call that
// analyzes the transcript.

import type { Accent } from "./fyv-profile";

export type MessageEntry = { who: "you" | "kai"; text: string };

export type SessionSnapshot = {
  startedAt: number;
  endedAt: number;
  userName: string;
  kaiName: string;
  accent: Accent;
  pushbackCount: number;
  messageHistory: MessageEntry[];
};

export type QuestionType =
  | "META"
  | "CHALLENGING"
  | "CLARIFYING"
  | "EXPLORATORY"
  | "FACTUAL";

export type ScorecardResponse = {
  questionsAsked: number;
  questionBreakdown: Record<QuestionType, number>;
  bestQuestion: { text: string; type: QuestionType; note: string };
  whatTookCourage: string;
  tryTomorrow: string;
  mindChanged: number;
};

export type CachedScorecard = {
  key: number; // startedAt — invalidation handle
  data: ScorecardResponse;
};

const KEY_SESSION = "fyv-last-session";
const KEY_SCORECARD = "fyv-last-scorecard";

const PUSHBACK_PATTERNS: RegExp[] = [
  /i (don'?t|do not) (think|agree|believe)/i,
  /actually,? i think/i,
  /that'?s not (right|fair|true)/i,
  /i disagree/i,
  /but (doesn'?t|what about)/i,
  /^no,? i think/i,
  /wait,? (but|what)/i,
];

export function isPushback(text: string): boolean {
  return PUSHBACK_PATTERNS.some((p) => p.test(text));
}

// `useSyncExternalStore` demands a stable reference when the underlying bytes
// haven't changed; otherwise every render looks like a new value and React
// spins into an infinite update loop. Cache parsed objects by raw string so
// repeated reads return the same instance until localStorage actually moves.
const parseCache = new Map<string, { raw: string | null; value: unknown }>();

function readJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return null;
  }
  const cached = parseCache.get(key);
  if (cached && cached.raw === raw) return cached.value as T | null;
  let value: unknown = null;
  if (raw != null) {
    try {
      value = JSON.parse(raw);
    } catch {
      value = null;
    }
  }
  parseCache.set(key, { raw, value });
  return value as T | null;
}

function writeJSON(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(value);
    window.localStorage.setItem(key, raw);
    window.dispatchEvent(new StorageEvent("storage", { key, newValue: raw }));
  } catch {
    // Quota / private mode — the scorecard will fall back to empty state.
  }
}

function clearKey(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new StorageEvent("storage", { key, newValue: null }));
  } catch {
    // best effort
  }
}

export function saveSessionSnapshot(snapshot: SessionSnapshot) {
  writeJSON(KEY_SESSION, snapshot);
  // A new session invalidates the previous scorecard cache.
  clearKey(KEY_SCORECARD);
}

export function readSessionSnapshot(): SessionSnapshot | null {
  return readJSON<SessionSnapshot>(KEY_SESSION);
}

export function readCachedScorecard(startedAt: number): ScorecardResponse | null {
  const cached = readJSON<CachedScorecard>(KEY_SCORECARD);
  if (!cached || cached.key !== startedAt) return null;
  return cached.data;
}

export function writeCachedScorecard(startedAt: number, data: ScorecardResponse) {
  writeJSON(KEY_SCORECARD, { key: startedAt, data });
}

// Subscribe to localStorage changes for a given key. Mirrors the pattern in
// fyv-profile.ts so the scorecard page can hydrate via useSyncExternalStore
// and react to a fresh session written by /session.
export function subscribeSnapshot(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: StorageEvent) => {
    if (e.key === null || e.key === KEY_SESSION) listener();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

export function subscribeCachedScorecard(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: StorageEvent) => {
    if (e.key === null || e.key === KEY_SCORECARD) listener();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}
