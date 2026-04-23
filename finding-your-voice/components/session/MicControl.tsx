"use client";

import * as React from "react";

export interface MicControlProps {
  muted: boolean;
  onToggle: () => void;
}

// Floating mic toggle pinned to the bottom-right of the session surface.
// Mirrors the top-right "end session" pattern: a small breathing accent dot
// beside the control. The dot stops + greys when muted so the visual state of
// the page never contradicts the mic state.
export function MicControl({ muted, onToggle }: MicControlProps) {
  return (
    <div
      style={{
        position: "absolute",
        right: 48,
        bottom: 32,
        display: "flex",
        alignItems: "center",
        gap: 14,
        zIndex: 3,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: muted ? "var(--fyv-fg-quiet)" : "var(--fyv-accent)",
          animation: muted
            ? "none"
            : "fyv-breathe 1800ms var(--fyv-ease-breath) infinite",
          transition: "background 200ms ease",
        }}
      />
      <MicToggle muted={muted} onClick={onToggle} />
    </div>
  );
}

interface MicToggleProps {
  muted: boolean;
  onClick: () => void;
}

function MicToggle({ muted, onClick }: MicToggleProps) {
  const [hover, setHover] = React.useState(false);
  const [focus, setFocus] = React.useState(false);
  const label = muted ? "Unmute microphone" : "Mute microphone";

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={muted}
      title={label}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={{
        width: 52,
        height: 52,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 999,
        background: muted
          ? "var(--fyv-bg-subtle)"
          : hover
            ? "var(--fyv-accent-glow)"
            : "transparent",
        border: `1px solid ${
          muted ? "var(--fyv-border)" : hover ? "var(--fyv-accent)" : "var(--fyv-border)"
        }`,
        color: muted ? "var(--fyv-fg-muted)" : "var(--fyv-accent)",
        cursor: "pointer",
        padding: 0,
        outline: focus ? "2px solid var(--fyv-accent)" : "none",
        outlineOffset: 2,
        transition:
          "background 200ms ease, border-color 200ms ease, color 200ms ease",
        boxShadow: muted ? "none" : "0 1px 2px rgba(0,0,0,0.04)",
      }}
    >
      <MicIcon muted={muted} />
      <span
        aria-live="polite"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: "hidden",
          clip: "rect(0,0,0,0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {muted ? "Microphone muted" : "Microphone live"}
      </span>
    </button>
  );
}

function MicIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x={9} y={3} width={6} height={11} rx={3} />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <line x1={12} y1={18} x2={12} y2={21} />
      {muted && <line x1={4} y1={4} x2={20} y2={20} />}
    </svg>
  );
}
