"use client";

import { TextLink } from "@/components/fyv";

// The session duration is tracked internally via `useCallDurationTimestamp` in
// SessionSurface (available for the scorecard), but we don't surface it here —
// watching a clock count up creates implicit pressure to "perform." The
// breathing dot alone signals "we're connected."
export interface SessionTopBarProps {
  onEnd: () => void;
}

export function SessionTopBar({ onEnd }: SessionTopBarProps) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 14,
        padding: "24px 48px",
        zIndex: 3,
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
      <TextLink
        href="#"
        onClick={(e) => {
          e.preventDefault();
          onEnd();
        }}
      >
        end session
      </TextLink>
    </div>
  );
}
