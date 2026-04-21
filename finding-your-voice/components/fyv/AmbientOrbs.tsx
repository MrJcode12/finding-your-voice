"use client";

import * as React from "react";

export type AmbientOrbsVariant = "aurora" | "circles";

export interface AmbientOrbsProps {
  variant?: AmbientOrbsVariant;
  /** When true, fills the nearest positioned ancestor instead of the viewport. */
  contained?: boolean;
}

type Orb = {
  size: number;
  top: string;
  left: string;
  animation: string;
  duration: number;
  delay: number;
  background: string;
  filter: string;
  opacity: number;
  border?: string;
};

type RuntimeOrb = Orb & { key: number; popping: boolean };

const DRIFTS = ["fyv-drift-a", "fyv-drift-b", "fyv-drift-c", "fyv-drift-d"] as const;
const POP_MS = 420;

const AURORA: Orb[] = [
  {
    size: 520,
    top: "-8%",
    left: "-6%",
    animation: "fyv-drift-a",
    duration: 34000,
    delay: 0,
    background:
      "radial-gradient(circle, var(--fyv-accent) 0%, transparent 65%)",
    filter: "blur(90px)",
    opacity: 0.38,
  },
  {
    size: 440,
    top: "55%",
    left: "62%",
    animation: "fyv-drift-b",
    duration: 42000,
    delay: -8000,
    background:
      "radial-gradient(circle, var(--fyv-accent-glow) 0%, transparent 68%)",
    filter: "blur(110px)",
    opacity: 0.45,
  },
  {
    size: 380,
    top: "20%",
    left: "70%",
    animation: "fyv-drift-c",
    duration: 38000,
    delay: -14000,
    background:
      "radial-gradient(circle, var(--fyv-accent) 0%, transparent 60%)",
    filter: "blur(100px)",
    opacity: 0.28,
  },
  {
    size: 340,
    top: "70%",
    left: "10%",
    animation: "fyv-drift-d",
    duration: 46000,
    delay: -20000,
    background:
      "radial-gradient(circle, var(--fyv-accent-glow) 0%, transparent 65%)",
    filter: "blur(95px)",
    opacity: 0.32,
  },
];

const CIRCLES: Orb[] = [
  {
    size: 120,
    top: "12%",
    left: "8%",
    animation: "fyv-drift-a",
    duration: 22000,
    delay: 0,
    background: "var(--fyv-accent)",
    filter: "blur(2px)",
    opacity: 0.28,
  },
  {
    size: 72,
    top: "68%",
    left: "14%",
    animation: "fyv-drift-b",
    duration: 26000,
    delay: -6000,
    background: "transparent",
    filter: "none",
    opacity: 0.55,
    border: "2px solid var(--fyv-accent)",
  },
  {
    size: 160,
    top: "18%",
    left: "76%",
    animation: "fyv-drift-c",
    duration: 28000,
    delay: -10000,
    background: "var(--fyv-accent-glow)",
    filter: "blur(4px)",
    opacity: 0.45,
  },
  {
    size: 58,
    top: "74%",
    left: "78%",
    animation: "fyv-drift-d",
    duration: 20000,
    delay: -4000,
    background: "var(--fyv-accent)",
    filter: "blur(1px)",
    opacity: 0.35,
  },
  {
    size: 44,
    top: "42%",
    left: "48%",
    animation: "fyv-drift-b",
    duration: 30000,
    delay: -12000,
    background: "transparent",
    filter: "none",
    opacity: 0.5,
    border: "2px solid var(--fyv-accent)",
  },
  {
    size: 96,
    top: "82%",
    left: "54%",
    animation: "fyv-drift-a",
    duration: 32000,
    delay: -18000,
    background: "var(--fyv-accent)",
    filter: "blur(3px)",
    opacity: 0.22,
  },
];

// Respawn keeps the orb's visual style (from the original preset slot) but
// re-randomizes position and drift timing so the ambient composition keeps
// evolving rather than settling back into the same layout.
function respawn(base: Orb, newKey: number): RuntimeOrb {
  const animation = DRIFTS[Math.floor(Math.random() * DRIFTS.length)];
  const duration = 20000 + Math.random() * 18000;
  return {
    ...base,
    top: `${8 + Math.random() * 74}%`,
    left: `${6 + Math.random() * 82}%`,
    animation,
    duration,
    delay: -Math.random() * duration,
    key: newKey,
    popping: false,
  };
}

export function AmbientOrbs({
  variant = "aurora",
  contained = false,
}: AmbientOrbsProps) {
  const preset = variant === "aurora" ? AURORA : CIRCLES;
  const nextKey = React.useRef(preset.length);
  const [orbs, setOrbs] = React.useState<RuntimeOrb[]>(() =>
    preset.map((o, i) => ({ ...o, key: i, popping: false })),
  );

  const handlePop = React.useCallback(
    (index: number) => {
      setOrbs((prev) => {
        const next = prev.slice();
        if (!next[index] || next[index].popping) return prev;
        next[index] = { ...next[index], popping: true };
        return next;
      });
      window.setTimeout(() => {
        setOrbs((prev) => {
          const next = prev.slice();
          if (!next[index]) return prev;
          next[index] = respawn(preset[index], nextKey.current++);
          return next;
        });
      }, POP_MS);
    },
    [preset],
  );

  return (
    <div
      aria-hidden
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {orbs.map((o, i) => (
        <div
          key={o.key}
          className="fyv-orb"
          style={{
            position: "absolute",
            top: o.top,
            left: o.left,
            width: o.size,
            height: o.size,
            animation: `${o.animation} ${o.duration}ms cubic-bezier(0.42, 0, 0.58, 1) ${o.delay}ms infinite`,
            willChange: "transform",
          }}
        >
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={() => handlePop(i)}
            className="fyv-orb-inner"
            style={{
              all: "unset",
              display: "block",
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              background: o.background,
              filter: o.filter,
              opacity: o.opacity,
              border: o.border,
              cursor: "pointer",
              pointerEvents: "auto",
              transformOrigin: "center",
              animation: o.popping
                ? `fyv-orb-pop ${POP_MS}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`
                : undefined,
              willChange: "transform, opacity",
            }}
          />
        </div>
      ))}
    </div>
  );
}
