import "server-only";

// In-memory sliding-window limiter. Single-process only — on a multi-instance
// deploy (Vercel serverless, multi-pod containers) this becomes "per instance
// per key," which is softer than the configured limit but still useful as a
// circuit breaker against a single hot client.
//
// To upgrade to durable + cross-instance limiting, swap the body of `check()`
// for an Upstash Redis or Vercel KV call — the rest of the app only sees the
// `RateLimitResult` shape and never touches the storage.

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterMs: number;
};

type Bucket = number[]; // timestamps (ms) of recent hits, oldest first

const buckets = new Map<string, Bucket>();

// Periodic sweep so abandoned keys don't pile up forever. Runs at most once a
// minute and only walks keys older than the longest window we've seen.
let lastSweep = 0;
const SWEEP_INTERVAL_MS = 60_000;

function sweep(now: number, maxWindowMs: number) {
  if (now - lastSweep < SWEEP_INTERVAL_MS) return;
  lastSweep = now;
  const cutoff = now - maxWindowMs;
  for (const [key, hits] of buckets) {
    while (hits.length && hits[0] <= cutoff) hits.shift();
    if (hits.length === 0) buckets.delete(key);
  }
}

export type LimitWindow = { limit: number; windowMs: number };

/**
 * Check a key against one or more sliding windows. The most-restrictive
 * window wins. Returns `ok: false` and a `retryAfterMs` if any window is full.
 *
 * Calling `check()` records a hit when `ok` is true. When `ok` is false the
 * call is a no-op against the bucket — failed checks should not count against
 * the user's budget.
 */
export function check(key: string, windows: LimitWindow[]): RateLimitResult {
  const now = Date.now();
  const maxWindowMs = windows.reduce((m, w) => Math.max(m, w.windowMs), 0);
  sweep(now, maxWindowMs);

  const hits = buckets.get(key) ?? [];
  // Drop expired hits up front so each window check is a slice tail count.
  const earliestNeeded = now - maxWindowMs;
  while (hits.length && hits[0] <= earliestNeeded) hits.shift();

  let worstRetry = 0;
  let tightestRemaining = Number.POSITIVE_INFINITY;

  for (const { limit, windowMs } of windows) {
    const cutoff = now - windowMs;
    let count = 0;
    let oldestInWindow = 0;
    for (let i = hits.length - 1; i >= 0; i -= 1) {
      const t = hits[i];
      if (t <= cutoff) break;
      count += 1;
      oldestInWindow = t;
    }
    if (count >= limit) {
      const retry = Math.max(1, oldestInWindow + windowMs - now);
      if (retry > worstRetry) worstRetry = retry;
      tightestRemaining = 0;
    } else {
      tightestRemaining = Math.min(tightestRemaining, limit - count - 1);
    }
  }

  if (worstRetry > 0) {
    return { ok: false, remaining: 0, retryAfterMs: worstRetry };
  }

  hits.push(now);
  buckets.set(key, hits);
  return {
    ok: true,
    remaining: Number.isFinite(tightestRemaining) ? tightestRemaining : 0,
    retryAfterMs: 0,
  };
}

// Pre-tuned policies for the app's external integration points. Tweak here.
export const POLICIES = {
  scorecard: [
    { limit: 5, windowMs: 60_000 },
    { limit: 50, windowMs: 24 * 60 * 60_000 },
  ],
  setLlmKey: [{ limit: 20, windowMs: 60_000 }],
} satisfies Record<string, LimitWindow[]>;
