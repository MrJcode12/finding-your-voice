"use client";

import { ThinkingDots, Waveform, Wobble } from "@/components/fyv";

export interface HeroWaveformProps {
  fft: ArrayLike<number> | null | undefined;
  thinking: boolean;
  kaiLabel: string;
  isPlaying: boolean;
  isMuted?: boolean;
}

export function HeroWaveform({ fft, thinking, kaiLabel, isPlaying, isMuted }: HeroWaveformProps) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        gap: 28,
      }}
    >
      <div
        style={{
          fontSize: 12,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: "var(--fyv-fg-quiet)",
          fontWeight: 500,
          animation: "fyv-fade-in 700ms var(--fyv-ease-out) 120ms both",
        }}
      >
        <Wobble text={kaiLabel} active={thinking} />
        {thinking && <ThinkingDots />}
      </div>
      <div
        style={{
          animation: "fyv-scale-in 900ms var(--fyv-ease-out) 200ms both",
        }}
      >
        <Waveform
          size={460}
          bars={34}
          active
          thinking={thinking}
          fftData={fft}
          isPlaying={isPlaying}
        />
      </div>
      <div
        style={{
          color: "var(--fyv-fg-quiet)",
          fontSize: 13,
          minHeight: 18,
          animation: "fyv-fade-in 700ms var(--fyv-ease-out) 700ms both",
        }}
      >
        {isMuted
          ? "paused — tap mic to resume"
          : thinking
            ? "thinking about what you said"
            : isPlaying
              ? `${kaiLabel} is talking`
              : "listening"}
      </div>
    </div>
  );
}
