"use client";

export type TranscriptEntry = { id: number; who: "you" | "kai"; text: string };

export interface TranscriptRibbonProps {
  entries: TranscriptEntry[];
  kaiLabel: string;
}

export function TranscriptRibbon({ entries, kaiLabel }: TranscriptRibbonProps) {
  return (
    <div
      style={{
        padding: "8px 48px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        maxWidth: 720,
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
            // Keyed by source-message index: unique even if the student says
            // the same short phrase twice, and stable across renders so
            // animation only fires for newly-inserted nodes.
            key={entry.id}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              textAlign: "center",
              maxWidth: 640,
              opacity: isLast ? 1 : 0.55,
              transition: "opacity 500ms ease",
              animation: "fyv-fade-up 500ms var(--fyv-ease-out) both",
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 500,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: isLast ? "var(--fyv-accent)" : "var(--fyv-fg-quiet)",
              }}
            >
              {isYou ? "you" : kaiLabel}
            </div>
            <div
              style={{
                fontSize: 15,
                lineHeight: 1.55,
                color: isLast ? "var(--fyv-fg)" : "var(--fyv-fg-quiet)",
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
