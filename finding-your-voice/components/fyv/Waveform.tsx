"use client";

import * as React from "react";

export interface WaveformProps {
  size?: number;
  bars?: number;
  active?: boolean;
  thinking?: boolean;
  /**
   * Optional real FFT data (0-255 bytes, one bin per bar). When provided and
   * non-empty the bar heights track the live mic; otherwise the component
   * falls back to a synthetic breathing animation so the room never feels dead.
   */
  fftData?: ArrayLike<number> | null;
}

function useSyntheticTick(active: boolean) {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    if (!active) return;
    let raf = 0;
    const loop = () => {
      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return tick;
}

export function Waveform({
  size = 420,
  bars = 32,
  active = true,
  thinking = false,
  fftData,
}: WaveformProps) {
  const tick = useSyntheticTick(active);

  const heights = React.useMemo(() => {
    const hasLiveFft =
      !thinking &&
      fftData != null &&
      fftData.length > 0 &&
      // at least one bin has energy — otherwise fall back to synthetic
      Array.from(fftData as ArrayLike<number>).some((v) => v > 2);

    if (hasLiveFft) {
      const data = fftData as ArrayLike<number>;
      return Array.from({ length: bars }, (_, i) => {
        const idx = Math.floor((i / bars) * data.length);
        const v = (data[idx] ?? 0) / 255;
        return Math.max(0.08, Math.min(1, v));
      });
    }

    const now = tick * 0.035;
    return Array.from({ length: bars }, (_, i) => {
      const breath = Math.sin(now * 0.5 + i * 0.12) * 0.5 + 0.5;
      const voice = thinking
        ? 0.18 + Math.sin(now * 0.9 + i * 0.4) * 0.08
        : Math.abs(Math.sin(now * 1.2 + i * 0.6)) * 0.6 +
          Math.abs(Math.sin(now * 2.0 + i * 0.25)) * 0.3;
      return Math.max(0.08, Math.min(1, breath * 0.4 + voice * 0.8));
    });
  }, [tick, bars, thinking, fftData]);

  // Particle ring is seeded once per mount — random placement has to stay stable
  // across renders, and `Math.random()` is impure so it can't live in useMemo.
  const [particles] = React.useState(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      angle: (i * 360) / 14 + Math.random() * 20,
      radiusFactor: 0.55 + Math.random() * 0.15,
      dotSize: 3 + Math.random() * 3,
      delay: Math.random() * 4000,
      duration: 5000 + Math.random() * 3000,
    })),
  );

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: "absolute",
          inset: "10%",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, var(--fyv-accent-glow), transparent 62%)",
          filter: "blur(22px)",
          opacity: active ? 1 : 0.3,
          transition: "opacity 600ms ease",
        }}
      />

      {/* Ripples */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: size * 0.55,
            height: size * 0.55,
            borderRadius: "50%",
            border: "1px solid var(--fyv-accent)",
            opacity: 0,
            animation: `fyv-ripple 2800ms cubic-bezier(0.22,1,0.36,1) ${i * 900}ms infinite`,
          }}
        />
      ))}

      {/* Particles */}
      {particles.map((p) => {
        const radius = size * p.radiusFactor;
        const x = Math.cos((p.angle * Math.PI) / 180) * radius;
        const y = Math.sin((p.angle * Math.PI) / 180) * radius;
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `calc(50% + ${x}px)`,
              top: `calc(50% + ${y}px)`,
              width: p.dotSize,
              height: p.dotSize,
              borderRadius: "50%",
              background: "var(--fyv-accent)",
              opacity: 0.35,
              transform: "translate(-50%,-50%)",
              animation: `fyv-float ${p.duration}ms cubic-bezier(0.4,0,0.6,1) ${p.delay}ms infinite, fyv-breathe 3200ms cubic-bezier(0.4,0,0.6,1) ${p.delay}ms infinite`,
            }}
          />
        );
      })}

      {/* Bars */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 5,
          height: size * 0.4,
          zIndex: 2,
        }}
      >
        {heights.map((h, i) => (
          <div
            key={i}
            style={{
              width: 5,
              height: `${h * 100}%`,
              minHeight: 8,
              background: "var(--fyv-accent)",
              borderRadius: 999,
              transition: "height 120ms linear",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function ThinkingDots() {
  return (
    <span
      style={{
        display: "inline-flex",
        gap: 4,
        marginLeft: 6,
        verticalAlign: "middle",
      }}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 4,
            height: 4,
            borderRadius: 999,
            background: "var(--fyv-accent)",
            animation: `fyv-dots 1400ms cubic-bezier(0.4,0,0.6,1) ${i * 200}ms infinite`,
          }}
        />
      ))}
    </span>
  );
}

export interface WobbleProps {
  text: string;
  active?: boolean;
}

export function Wobble({ text, active = false }: WobbleProps) {
  return (
    <span style={{ display: "inline-block" }}>
      {text.split("").map((c, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            animation: active
              ? `fyv-wobble 2400ms cubic-bezier(0.4,0,0.6,1) ${i * 90}ms infinite`
              : "none",
          }}
        >
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
}
