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
import { useKaiName } from "@/utils/fyv-profile";

const sessionDateLabel = () => {
  const d = new Date();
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
};

type QuestionBreakdownRow = {
  label: string;
  percent: number;
  count: number;
};

const questionRows: QuestionBreakdownRow[] = [
  { label: "Meta", percent: 75, count: 4 },
  { label: "Challenging", percent: 55, count: 3 },
  { label: "Extending", percent: 33, count: 2 },
  { label: "Connecting", percent: 33, count: 2 },
  { label: "Clarifying", percent: 16, count: 1 },
];

export default function ScorecardPage() {
  const router = useRouter();
  const [kaiName] = useKaiName();
  const kai = kaiName || "Kai";

  // Date label is client-only (user's locale/timezone). useSyncExternalStore
  // returns the placeholder during SSR and the real label on the client without
  // triggering a hydration mismatch warning.
  const label = React.useSyncExternalStore(
    () => () => {},
    () => sessionDateLabel(),
    () => "Session · …",
  );

  const stats: { value: string; label: string }[] = [
    { value: "12", label: "questions asked" },
    { value: "7", label: `pushbacks on ${kai}` },
    { value: "1", label: "mind changed" },
  ];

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
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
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
            <Eyebrow
              style={{
                marginBottom: 28,
                animation: "fyv-fade-up 600ms var(--fyv-ease-out) 400ms both",
              }}
            >
              The bravest question you asked today
            </Eyebrow>
            <div
              style={{
                fontFamily: "var(--fyv-font-serif)",
                fontSize: 44,
                fontWeight: 500,
                lineHeight: 1.2,
                letterSpacing: "-0.015em",
                color: "var(--fyv-fg)",
                maxWidth: 720,
                margin: "0 auto",
                animation: "fyv-fade-up 800ms var(--fyv-ease-out) 580ms both",
              }}
            >
              &ldquo;What if the{" "}
              <span className="fyv-highlight-paint">opposite</span> of
              loneliness isn&apos;t having friends — what if it&apos;s just
              being known?&rdquo;
            </div>
            <div
              style={{
                marginTop: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                animation: "fyv-fade-in 700ms var(--fyv-ease-out) 1200ms both",
              }}
            >
              <Badge active>Meta</Badge>
              <span
                style={{ color: "var(--fyv-fg-quiet)", fontSize: 13 }}
              >
                You made {kai} pause for 6 seconds.
              </span>
            </div>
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
        <Card
          style={{
            animation: "fyv-fade-up 700ms var(--fyv-ease-out) 1800ms both",
          }}
        >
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
              12 total
            </div>
          </div>
          {questionRows.map((row, i) => (
            <div
              key={row.label}
              style={{
                display: "grid",
                gridTemplateColumns: "140px 1fr 40px",
                alignItems: "center",
                gap: 16,
                padding: "10px 0",
                animation: `fyv-fade-in 500ms var(--fyv-ease-out) ${2000 + i * 100}ms both`,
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
                {row.label}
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
                    width: `${row.percent}%`,
                    height: "100%",
                    background: "var(--fyv-accent)",
                    borderRadius: 999,
                    animation: `fyv-bar-grow 1200ms var(--fyv-ease-out) ${2100 + i * 100}ms both`,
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
                {row.count}
              </div>
            </div>
          ))}
        </Card>

        {/* Tips */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          <Card
            style={{
              padding: 28,
              animation: "fyv-fade-up 600ms var(--fyv-ease-out) 2600ms both",
            }}
          >
            <Caps style={{ marginBottom: 16 }}>What took courage</Caps>
            <div style={{ fontSize: 17, lineHeight: 1.5, color: "var(--fyv-fg)" }}>
              You asked something you weren&apos;t sure you&apos;d get right —
              and sat with it for 40 whole seconds instead of backing down.
            </div>
          </Card>
          <Card
            style={{
              padding: 28,
              animation: "fyv-fade-up 600ms var(--fyv-ease-out) 2720ms both",
            }}
          >
            <Caps
              style={{ marginBottom: 16, color: "var(--fyv-fg-muted)" }}
            >
              Try tomorrow
            </Caps>
            <div style={{ fontSize: 17, lineHeight: 1.5, color: "var(--fyv-fg)" }}>
              Ask at least one <span className="fyv-highlight">&ldquo;why&rdquo;</span>{" "}
              question before {kai} does.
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
            animation: "fyv-fade-in 700ms var(--fyv-ease-out) 2900ms both",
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
