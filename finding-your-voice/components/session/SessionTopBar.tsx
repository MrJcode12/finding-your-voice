"use client";

export interface SessionTopBarProps {
  timestamp: string;
}

export function SessionTopBar({ timestamp }: SessionTopBarProps) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "24px 48px",
        zIndex: 3,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          color: "var(--fyv-fg-muted)",
          fontSize: 13,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            background: "var(--fyv-accent)",
            animation: "fyv-breathe 1800ms var(--fyv-ease-breath) infinite",
          }}
        />
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{timestamp}</span>
      </div>
    </div>
  );
}
