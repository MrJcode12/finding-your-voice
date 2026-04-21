"use client";

export type TranscriptEntry = { who: "you" | "kai"; text: string };

export interface TranscriptRibbonProps {
  entries: TranscriptEntry[];
  kaiLabel: string;
}

export function TranscriptRibbon({ entries, kaiLabel }: TranscriptRibbonProps) {
  return (
    <div
      style={{
        padding: "28px 48px 48px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        maxWidth: 860,
        margin: "0 auto",
        width: "100%",
        zIndex: 2,
      }}
    >
      {entries.map((entry, i) => {
        const isYou = entry.who === "you";
        const isLast = i === entries.length - 1;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
              opacity: isLast ? 1 : 0.65,
              transition: "opacity 400ms ease",
              animation: `fyv-fade-up 600ms var(--fyv-ease-out) ${900 + i * 180}ms both`,
            }}
          >
            <div
              style={{
                width: 36,
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: isLast ? "var(--fyv-accent)" : "var(--fyv-fg-quiet)",
                paddingTop: 3,
              }}
            >
              {isYou ? "you" : kaiLabel}
            </div>
            <div
              style={{
                fontSize: 16,
                lineHeight: 1.6,
                color: isLast ? "var(--fyv-fg)" : "var(--fyv-fg-quiet)",
                flex: 1,
              }}
            >
              {entry.text}
            </div>
          </div>
        );
      })}
    </div>
  );
}
