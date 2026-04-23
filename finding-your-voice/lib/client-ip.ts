import "server-only";

import { headers } from "next/headers";

// Best-effort client IP extraction. Order matches the proxies most likely to
// sit in front of this app (Vercel, generic reverse proxies). Falls back to
// "unknown" so the limiter still bucketizes — better than disabling the
// limit entirely when we can't identify the caller.
const HEADER_PRIORITY = [
  "x-vercel-forwarded-for",
  "x-forwarded-for",
  "x-real-ip",
  "cf-connecting-ip",
  "fly-client-ip",
];

function parseFirst(value: string | null): string | null {
  if (!value) return null;
  const first = value.split(",")[0]?.trim();
  return first || null;
}

export function ipFromHeaders(h: Headers): string {
  for (const name of HEADER_PRIORITY) {
    const v = parseFirst(h.get(name));
    if (v) return v;
  }
  return "unknown";
}

// For server components / server actions where the request isn't passed in.
export async function ipFromRequestContext(): Promise<string> {
  const h = await headers();
  return ipFromHeaders(h);
}
