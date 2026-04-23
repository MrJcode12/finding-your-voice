"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  Caps,
  Eyebrow,
  TextLink,
} from "@/components/fyv";
import {
  readCachedScorecard,
  readSessionSnapshot,
  subscribeCachedScorecard,
  subscribeSnapshot,
  writeCachedScorecard,
  type QuestionType,
  type ScorecardResponse,
  type SessionSnapshot,
} from "@/utils/session-capture";

const BREAKDOWN_ORDER: { key: QuestionType; label: string }[] = [
  { key: "META", label: "Meta" },
  { key: "CHALLENGING", label: "Challenging" },
  { key: "EXPLORATORY", label: "Exploratory" },
  { key: "CLARIFYING", label: "Clarifying" },
  { key: "FACTUAL", label: "Factual" },
];

function formatSessionLabel(startedAt: number | null): string {
  if (startedAt == null) return "Session · …";
  const d = new Date(startedAt);
  const date = d.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `Session · ${date} · ${time}`;
}

function useSessionSnapshot(): SessionSnapshot | null | undefined {
  // undefined = not yet hydrated (SSR), null = no session present
  return React.useSyncExternalStore(
    subscribeSnapshot,
    () => readSessionSnapshot(),
    () => undefined as unknown as SessionSnapshot | null,
  );
}

function useCachedScorecard(startedAt: number | undefined) {
  // Read the cached scorecard through the same subscription pattern — when
  // the effect below writes the response to localStorage, this hook re-reads
  // and the page updates without any setState-in-effect.
  return React.useSyncExternalStore(
    subscribeCachedScorecard,
    () => (startedAt != null ? readCachedScorecard(startedAt) : null),
    () => null,
  );
}

export default function ScorecardPage() {
  const router = useRouter();
  const snapshot = useSessionSnapshot();
  const scorecard = useCachedScorecard(
    snapshot && snapshot !== undefined ? snapshot.startedAt : undefined,
  );

  const [error, setError] = React.useState<string | null>(null);
  // `loading` is derived — no state needed.
  const loading = !!snapshot && !scorecard && !error;

  // Fetch when we have a snapshot but no cached scorecard. The write lands in
  // localStorage; `useCachedScorecard` picks it up via its subscription.
  React.useEffect(() => {
    if (!snapshot || scorecard) return;
    let cancelled = false;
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
        });
        if (!res.ok) {
          const msg = (await res.json().catch(() => ({}))).error ?? res.statusText;
          if (!cancelled) setError(String(msg));
          return;
        }
        const data = (await res.json()) as ScorecardResponse;
        if (cancelled) return;
        writeCachedScorecard(snapshot.startedAt, data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Unknown error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [snapshot, scorecard]);

  const kai = snapshot?.kaiName || "Kai";
  const label = React.useSyncExternalStore(
    () => () => {},
    () => formatSessionLabel(snapshot?.startedAt ?? null),
    () => "Session · …",
  );

  // Empty state — no session in localStorage (direct link, cleared storage).
  if (snapshot === null) {
    return (
      <div
        className="fyv-grid-bg frame"
        data-screen-label="scorecard-empty"
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 48,
          textAlign: "center",
        }}
      >
        <div
          style={{
            maxWidth: 480,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
          }}
        >
          <Eyebrow>no recent session</Eyebrow>
          <h1 className="fyv-display" style={{ margin: 0 }}>
            nothing to show{" "}
            <span className="fyv-highlight">yet</span>.
          </h1>
          <p
            style={{
              color: "var(--fyv-fg-muted)",
              fontSize: 16,
              lineHeight: 1.55,
              margin: 0,
            }}
          >
            Your scorecard appears after a conversation. Start one and it will show
            up here.
          </p>
          <Button variant="primary" onClick={() => router.push("/start")}>
            Start a session →
          </Button>
        </div>
      </div>
    );
  }

  // SSR / pre-hydration — render nothing to avoid a mismatch.
  if (snapshot === undefined) {
    return (
      <div
        className="fyv-grid-bg frame"
        style={{ minHeight: "100vh" }}
        data-screen-label="scorecard-hydrating"
      />
    );
  }

  // Show user-turn count as a fallback so the stat card isn't sitting at 0
  // during the loading window — AI refines it to actual question count later.
  const localUserTurns = snapshot.messageHistory.filter(
    (m) => m.who === "you",
  ).length;
  const questionsAsked = scorecard?.questionsAsked ?? localUserTurns;
  const mindChanged = scorecard?.mindChanged ?? 0;

  const stats: { value: string; label: string }[] = [
    { value: String(questionsAsked), label: "questions asked" },
    {
      value: String(snapshot.pushbackCount),
      label: `pushbacks on ${kai}`,
    },
    { value: String(mindChanged), label: "mind changed" },
  ];

  const totalBreakdown = BREAKDOWN_ORDER.reduce(
    (sum, { key }) => sum + (scorecard?.questionBreakdown[key] ?? 0),
    0,
  );
  const maxCount = Math.max(
    1,
    ...BREAKDOWN_ORDER.map(({ key }) => scorecard?.questionBreakdown[key] ?? 0),
  );

  return (
    <div
      className="fyv-grid-bg frame"
      data-screen-label="scorecard"
      style={{ minHeight: "100vh", padding: "48px 48px 72px" }}
    >
      <div
        style={{
          maxWidth: 960,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 48,
        }}
      >
        {/* Top: prominent loading banner while the scorecard generates, swaps
            to the subtle date label once it's ready. */}
        {loading ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              padding: "8px 24px",
              textAlign: "center",
              animation: "fyv-fade-in 500ms var(--fyv-ease-out) both",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 999,
                    background: "var(--fyv-accent)",
                    animation: `fyv-dots 1400ms cubic-bezier(0.4,0,0.6,1) ${i * 200}ms infinite`,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                fontFamily: "var(--fyv-font-serif)",
                fontSize: 22,
                fontStyle: "italic",
                color: "var(--fyv-fg)",
                lineHeight: 1.3,
              }}
            >
              reading your conversation
            </div>
            <div
              style={{
                fontSize: 13,
                color: "var(--fyv-fg-quiet)",
                maxWidth: 420,
                lineHeight: 1.5,
              }}
            >
              finding the bravest question you asked and writing you a note —
              this usually takes a few seconds.
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              animation: "fyv-fade-in 400ms var(--fyv-ease-out) both",
            }}
          >
            <div
              style={{
                color: "var(--fyv-fg-quiet)",
                fontSize: 13,
                letterSpacing: "0.04em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {label}
            </div>
          </div>
        )}

        {error && (
          <Card style={{ padding: 24 }}>
            <Caps style={{ marginBottom: 10, color: "var(--fyv-fg-muted)" }}>
              couldn&apos;t load your scorecard
            </Caps>
            <div style={{ fontSize: 15, color: "var(--fyv-fg)" }}>{error}</div>
            <div style={{ marginTop: 16 }}>
              <TextLink
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  window.location.reload();
                }}
              >
                try again
              </TextLink>
            </div>
          </Card>
        )}

        {/* Trophy */}
        <div
          style={{
            position: "relative",
            animation: "fyv-scale-in 900ms var(--fyv-ease-out) 120ms both",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: -40,
              borderRadius: 32,
              background:
                "radial-gradient(ellipse at top, var(--fyv-accent-glow), transparent 65%)",
              filter: "blur(24px)",
              zIndex: 0,
              pointerEvents: "none",
              animation: "fyv-breathe 4200ms var(--fyv-ease-breath) infinite",
            }}
          />
          <div
            style={{
              position: "relative",
              zIndex: 1,
              textAlign: "center",
              padding: "72px 48px 80px",
              background: "#fff",
              border: "1px solid var(--fyv-border)",
              borderRadius: 24,
              boxShadow: "var(--fyv-shadow-hero)",
            }}
          >
            <Eyebrow style={{ marginBottom: 28 }}>
              The bravest question you asked today
            </Eyebrow>
            <div
              style={{
                fontFamily: "var(--fyv-font-serif)",
                fontSize: scorecard ? 44 : 26,
                fontWeight: 500,
                lineHeight: 1.3,
                letterSpacing: "-0.015em",
                color: scorecard ? "var(--fyv-fg)" : "var(--fyv-fg-muted)",
                fontStyle: scorecard ? "normal" : "italic",
                maxWidth: 720,
                margin: "0 auto",
                minHeight: 56,
                animation: scorecard
                  ? "fyv-fade-in 500ms var(--fyv-ease-out) both"
                  : "fyv-breathe 2400ms var(--fyv-ease-breath) infinite",
                transition: "font-size 400ms var(--fyv-ease-out), color 400ms ease",
              }}
            >
              {scorecard
                ? `“${scorecard.bestQuestion.text}”`
                : "looking back through what you asked…"}
            </div>
            {scorecard && (
              <div
                style={{
                  marginTop: 36,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  flexWrap: "wrap",
                }}
              >
                <Badge active>
                  {scorecard.bestQuestion.type.charAt(0) +
                    scorecard.bestQuestion.type.slice(1).toLowerCase()}
                </Badge>
                <span
                  style={{
                    color: "var(--fyv-fg-quiet)",
                    fontSize: 13,
                    maxWidth: 560,
                  }}
                >
                  {scorecard.bestQuestion.note}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
          }}
        >
          {stats.map((stat, i) => (
            <Card
              key={stat.label}
              style={{
                animation: `fyv-fade-up 600ms var(--fyv-ease-out) ${1400 + i * 120}ms both`,
              }}
            >
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                  color: "var(--fyv-fg)",
                  fontVariantNumeric: "tabular-nums",
                  marginBottom: 8,
                }}
              >
                {stat.value}
              </div>
              <div style={{ fontSize: 14, color: "var(--fyv-fg-muted)" }}>
                {stat.label}
              </div>
            </Card>
          ))}
        </div>

        {/* Question-type chart */}
        <Card>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 20,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 500 }}>
              the kinds of questions you asked
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--fyv-fg-quiet)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              {totalBreakdown} total
            </div>
          </div>
          {BREAKDOWN_ORDER.map(({ key, label: rowLabel }) => {
            const count = scorecard?.questionBreakdown[key] ?? 0;
            const percent = Math.round((count / maxCount) * 100);
            return (
              <div
                key={key}
                style={{
                  display: "grid",
                  gridTemplateColumns: "140px 1fr 40px",
                  alignItems: "center",
                  gap: 16,
                  padding: "10px 0",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "var(--fyv-fg-muted)",
                  }}
                >
                  {rowLabel}
                </div>
                <div
                  style={{
                    height: 8,
                    background: "var(--fyv-bg-subtle)",
                    borderRadius: 999,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${percent}%`,
                      height: "100%",
                      background: "var(--fyv-accent)",
                      borderRadius: 999,
                      transition: "width 800ms var(--fyv-ease-out)",
                    }}
                  />
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--fyv-fg-muted)",
                    textAlign: "right",
                    fontVariantNumeric: "tabular-nums",
                    fontWeight: 500,
                  }}
                >
                  {count}
                </div>
              </div>
            );
          })}
        </Card>

        {/* Tips */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          <Card style={{ padding: 28 }}>
            <Caps style={{ marginBottom: 16 }}>What took courage</Caps>
            <div
              style={{
                fontSize: scorecard ? 17 : 15,
                lineHeight: 1.5,
                color: scorecard ? "var(--fyv-fg)" : "var(--fyv-fg-muted)",
                fontStyle: scorecard ? "normal" : "italic",
                minHeight: 50,
                animation: scorecard
                  ? "fyv-fade-in 500ms var(--fyv-ease-out) both"
                  : "fyv-breathe 2400ms var(--fyv-ease-breath) infinite",
              }}
            >
              {scorecard?.whatTookCourage ??
                "finding the moment you showed up…"}
            </div>
          </Card>
          <Card style={{ padding: 28 }}>
            <Caps style={{ marginBottom: 16, color: "var(--fyv-fg-muted)" }}>
              Try tomorrow
            </Caps>
            <div
              style={{
                fontSize: scorecard ? 17 : 15,
                lineHeight: 1.5,
                color: scorecard ? "var(--fyv-fg)" : "var(--fyv-fg-muted)",
                fontStyle: scorecard ? "normal" : "italic",
                minHeight: 50,
                animation: scorecard
                  ? "fyv-fade-in 500ms var(--fyv-ease-out) both"
                  : "fyv-breathe 2400ms var(--fyv-ease-breath) infinite",
              }}
            >
              {scorecard?.tryTomorrow ??
                "thinking of one small thing worth trying…"}
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 24,
            paddingTop: 8,
          }}
        >
          <Button variant="primary" onClick={() => router.push("/session")}>
            New session
          </Button>
          <TextLink>save to my journal</TextLink>
        </div>
      </div>
    </div>
  );
}
