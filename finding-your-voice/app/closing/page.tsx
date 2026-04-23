"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AmbientOrbs } from "@/components/fyv";
import { useName } from "@/utils/fyv-profile";
import {
  readCachedScorecard,
  readSessionSnapshot,
  writeCachedScorecard,
  type ScorecardResponse,
} from "@/utils/session-capture";

const TYPE_SPEED_MS = 38;
const HOLD_BETWEEN_MS = 1400;
const HOLD_AFTER_MS = 1200;
// If the API stalls, don't strand the user on the closing screen forever.
// Scorecard page will continue to show its own loading state.
const MAX_WAIT_FOR_SCORECARD_MS = 15000;

export default function ClosingPage() {
  const router = useRouter();
  const [userName] = useName();

  const lines = React.useMemo(() => {
    const who = userName?.trim() ? `, ${userName.trim()}` : "";
    return [
      `I'm proud of you${who} — for asking, and for doing this.`,
      `Thank you for your time. And here's the summary of the conversation.`,
    ];
  }, [userName]);

  const [phase, setPhase] = React.useState(0);
  const [typed, setTyped] = React.useState("");
  // Drives the final redirect. Flips true when the scorecard lands in cache,
  // when the fetch errors, or when the safety timeout fires.
  const [scorecardReady, setScorecardReady] = React.useState(false);
  // Flips true once the last line has finished typing + held.
  const [copyDone, setCopyDone] = React.useState(false);

  const current = lines[phase] ?? "";
  const isLast = phase >= lines.length - 1;
  const done = typed.length >= current.length;

  // Prefetch the scorecard in parallel with the typing animation so that by
  // the time we navigate, the response is already cached and /scorecard can
  // render instantly from localStorage.
  React.useEffect(() => {
    const snapshot = readSessionSnapshot();
    if (!snapshot) {
      setScorecardReady(true);
      return;
    }
    if (readCachedScorecard(snapshot.startedAt)) {
      setScorecardReady(true);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      if (!cancelled) setScorecardReady(true);
    }, MAX_WAIT_FOR_SCORECARD_MS);

    (async () => {
      try {
        const res = await fetch("/api/scorecard", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            messageHistory: snapshot.messageHistory,
            pushbackCount: snapshot.pushbackCount,
            userName: snapshot.userName,
            kaiName: snapshot.kaiName,
          }),
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as ScorecardResponse;
        if (cancelled) return;
        writeCachedScorecard(snapshot.startedAt, data);
      } catch {
        // Network / abort — fall through; scorecard page will retry or error.
      } finally {
        if (!cancelled) setScorecardReady(true);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, []);

  React.useEffect(() => {
    setTyped("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped(current.slice(0, i));
      if (i >= current.length) window.clearInterval(id);
    }, TYPE_SPEED_MS);
    return () => window.clearInterval(id);
  }, [current]);

  // Advance phases; after the final phase holds, mark copy as done.
  React.useEffect(() => {
    if (!done) return;
    if (isLast) {
      const id = window.setTimeout(() => setCopyDone(true), HOLD_AFTER_MS);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setPhase((p) => p + 1), HOLD_BETWEEN_MS);
    return () => window.clearTimeout(id);
  }, [done, isLast]);

  // Redirect only when both the copy has played AND the scorecard is cached.
  React.useEffect(() => {
    if (copyDone && scorecardReady) router.replace("/scorecard");
  }, [copyDone, scorecardReady, router]);

  const waitingOnScorecard = copyDone && !scorecardReady;

  return (
    <div
      className="fyv-grid-bg frame"
      data-screen-label="closing"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 48,
        position: "relative",
      }}
    >
      <AmbientOrbs variant="circles" />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 640,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
        }}
      >
        <p
          key={phase}
          aria-live="polite"
          style={{
            margin: 0,
            fontFamily: "var(--fyv-font-serif, ui-serif, Georgia, serif)",
            fontSize: "clamp(22px, 3.2vw, 30px)",
            lineHeight: 1.45,
            color: "var(--fyv-ink, #1a1a1a)",
            letterSpacing: "-0.01em",
            animation: "fyv-closing-fade 500ms ease both",
          }}
        >
          {typed}
          <span
            aria-hidden
            style={{
              display: "inline-block",
              width: "0.08em",
              height: "1em",
              marginLeft: 2,
              verticalAlign: "-0.12em",
              background: "currentColor",
              opacity: done ? 0 : 0.7,
              animation: "fyv-caret-blink 1s steps(2, start) infinite",
              transition: "opacity 400ms ease",
            }}
          />
        </p>
        {waitingOnScorecard && (
          <div
            aria-live="polite"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              color: "var(--fyv-fg-quiet, #8a8a8a)",
              animation: "fyv-closing-fade 500ms ease both",
            }}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: "var(--fyv-accent)",
                  animation: `fyv-dots 1400ms cubic-bezier(0.4,0,0.6,1) ${i * 200}ms infinite`,
                }}
              />
            ))}
            <span style={{ marginLeft: 6 }}>gathering your summary</span>
          </div>
        )}
      </div>
      <style>{`
        @keyframes fyv-caret-blink { 50% { opacity: 0; } }
        @keyframes fyv-closing-fade {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: none; }
        }
      `}</style>
    </div>
  );
}
