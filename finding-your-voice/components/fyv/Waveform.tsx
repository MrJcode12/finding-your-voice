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
  /** True while Kai's audio is playing — flips particle orbit direction. */
  isPlaying?: boolean;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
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
  isPlaying = false,
}: WaveformProps) {
  const tick = useSyntheticTick(active);
  const reducedMotion = usePrefersReducedMotion();

  const heights = React.useMemo(() => {
    // User has mic energy — render a calm, slow wave (not raw FFT, which is
    // too jumpy for this tone). Mic FFT is ignored while Kai plays, because
    // speaker echo would otherwise paint the bars as if the user were talking.
    const userSpeaking =
      !thinking &&
      !isPlaying &&
      fftData != null &&
      fftData.length > 0 &&
      Array.from(fftData as ArrayLike<number>).some((v) => v > 2);

    const now = tick * 0.035;
    return Array.from({ length: bars }, (_, i) => {
      const breath = Math.sin(now * 0.5 + i * 0.12) * 0.5 + 0.5;
      let voice: number;
      if (thinking) {
        voice = 0.18 + Math.sin(now * 0.9 + i * 0.4) * 0.08;
      } else if (isPlaying) {
        // Kai speaking — most active / fastest pattern.
        voice =
          Math.abs(Math.sin(now * 1.2 + i * 0.6)) * 0.6 +
          Math.abs(Math.sin(now * 2.0 + i * 0.25)) * 0.3;
      } else if (userSpeaking) {
        // User speaking — calmer, slower wave.
        voice =
          Math.abs(Math.sin(now * 0.7 + i * 0.3)) * 0.32 +
          Math.abs(Math.sin(now * 1.1 + i * 0.18)) * 0.18;
      } else {
        // Idle listening — quiet breath.
        voice = 0.1 + Math.sin(now * 0.4 + i * 0.2) * 0.05;
      }
      return Math.max(0.08, Math.min(1, breath * 0.25 + voice * 0.9));
    });
  }, [tick, bars, thinking, fftData, isPlaying]);

  // Particle ring is seeded once per mount — random placement has to stay stable
  // across renders, and `Math.random()` is impure so it can't live in useMemo.
  const [particles] = React.useState(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      angle: ((i * 360) / 14 + Math.random() * 20) * (Math.PI / 180),
      radiusFactor: 0.55 + Math.random() * 0.15,
      dotSize: 3 + Math.random() * 3,
      breathPhase: Math.random() * Math.PI * 2,
    })),
  );

  const particleRefs = React.useRef<Array<HTMLDivElement | null>>([]);

  // rAF-driven particle motion: smoothed mic amplitude pulses the ring outward,
  // orbit direction flips when Kai is speaking, and idle drift keeps the room
  // feeling alive without mic input. Writes to DOM refs directly to avoid a
  // re-render storm at 60fps.
  React.useEffect(() => {
    if (!active || reducedMotion) return;

    let raf = 0;
    let rotation = 0;
    let level = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;

      let target = 0;
      if (fftData && fftData.length > 0) {
        const data = fftData as ArrayLike<number>;
        const start = Math.floor(data.length / 2);
        let sum = 0;
        let count = 0;
        for (let i = start; i < data.length; i++) {
          sum += data[i] ?? 0;
          count++;
        }
        target = count > 0 ? sum / count / 255 : 0;
        if (target < 0.04) target = 0;
      }
      const attack = target > level ? 0.35 : 0.08;
      level += (target - level) * attack;

      let omega = -0.00008; // idle CCW drift
      if (thinking) omega = -0.00003;
      else if (isPlaying) omega = 0.00012; // Kai speaking: reversed
      else if (level > 0.05) omega = -0.00008 - level * 0.0002;
      rotation += omega * dt;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const el = particleRefs.current[i];
        if (!el) continue;
        const angle = p.angle + rotation;
        const breath =
          Math.sin(now / 2400 + p.breathPhase) * 0.5 + 0.5; // 0..1
        const playPulse = isPlaying ? Math.sin(now / 600 + p.breathPhase) * 0.06 : 0;
        const pullIn = thinking ? -0.05 : 0;
        const radius =
          size * p.radiusFactor * (1 + level * 0.28 + playPulse + pullIn);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const baseOpacity = thinking ? 0.18 : 0.25;
        const opacity = Math.min(
          0.95,
          baseOpacity + level * 0.55 + breath * 0.12,
        );
        el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        el.style.opacity = String(opacity);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, reducedMotion, fftData, isPlaying, thinking, particles, size]);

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

      {/* Particles — positions driven by the rAF loop above. Initial transform
          places them at their seeded angle so the first paint is correct. */}
      {particles.map((p, i) => {
        const radius = size * p.radiusFactor;
        const x = Math.cos(p.angle) * radius;
        const y = Math.sin(p.angle) * radius;
        return (
          <div
            key={p.id}
            ref={(el) => {
              particleRefs.current[i] = el;
            }}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: p.dotSize,
              height: p.dotSize,
              borderRadius: "50%",
              background: "var(--fyv-accent)",
              opacity: reducedMotion ? 0.3 : 0.25,
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
              willChange: "transform, opacity",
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
