"use client";

import * as React from "react";
import {
  useVoice,
  useMicFft,
  useCallDurationTimestamp,
  type ConnectOptions,
} from "@humeai/voice-react";
import { useRouter } from "next/navigation";
import type { Hume } from "hume";
import {
  BackButton,
  Button,
  TextLink,
  Waveform,
  Wobble,
  ThinkingDots,
} from "@/components/fyv";
import { useKaiName } from "@/utils/fyv-profile";

type AuthProps =
  | { accessToken: string; apiKey?: never }
  | { apiKey: string; accessToken?: never };

type Props = AuthProps & {
  sessionSettings?: Hume.empathicVoice.SessionSettings;
};

type TranscriptEntry = { who: "you" | "kai"; text: string };

function useTranscript(messages: ReturnType<typeof useVoice>["messages"]) {
  return React.useMemo<TranscriptEntry[]>(() => {
    const out: TranscriptEntry[] = [];
    for (const m of messages) {
      if (m.type === "user_message" && m.message?.content) {
        out.push({ who: "you", text: m.message.content });
      } else if (m.type === "assistant_message" && m.message?.content) {
        out.push({ who: "kai", text: m.message.content });
      }
    }
    return out.slice(-3);
  }, [messages]);
}

/**
 * Thinking = connected, last visible message is from the user, and the
 * assistant hasn't started playing yet. This tracks the gap between
 * end-of-turn and first assistant audio.
 */
function useThinking(
  status: ReturnType<typeof useVoice>["status"],
  messages: ReturnType<typeof useVoice>["messages"],
  isPlaying: boolean,
): boolean {
  if (status.value !== "connected") return false;
  if (isPlaying) return false;
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.type === "user_message") return true;
    if (m.type === "assistant_message") return false;
  }
  return false;
}

export default function SessionSurface({
  accessToken,
  apiKey,
  sessionSettings,
}: Props) {
  const router = useRouter();
  const { status, connect, disconnect, messages, isPlaying } = useVoice();
  const fft = useMicFft();
  const timestamp = useCallDurationTimestamp();
  const [kaiName] = useKaiName();
  const transcript = useTranscript(messages);
  const thinking = useThinking(status, messages, isPlaying);

  const kaiLabel = (kaiName || "Kai").toLowerCase();

  const connectOptions: ConnectOptions = {
    auth:
      apiKey != null
        ? { type: "apiKey", value: apiKey }
        : { type: "accessToken", value: accessToken! },
    ...(sessionSettings != null && { sessionSettings }),
    configId: process.env.NEXT_PUBLIC_HUME_CONFIG_ID,
  };

  const handleStart = React.useCallback(() => {
    connect(connectOptions).catch(() => {
      /* surfaced via status.value change */
    });
  }, [connect, connectOptions]);

  const handleEnd = React.useCallback(async () => {
    await disconnect();
    router.push("/scorecard");
  }, [disconnect, router]);

  if (status.value !== "connected") {
    return (
      <div
        className="fyv-grid-bg frame"
        data-screen-label="session-start"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 48,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 520,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 32,
          }}
        >
          <BackButton
            onClick={() => router.push("/start")}
            style={{ alignSelf: "flex-start", marginBottom: 8 }}
          />
          <h1 className="fyv-display" style={{ margin: 0 }}>
            ready when <span className="fyv-highlight">you are</span>.
          </h1>
          <p
            style={{
              color: "var(--fyv-fg-muted)",
              fontSize: 17,
              margin: 0,
              lineHeight: 1.55,
            }}
          >
            Tap start, give{" "}
            <span
              style={{ color: "var(--fyv-accent)", fontWeight: 500 }}
            >
              {kaiName || "Kai"}
            </span>{" "}
            access to your mic, and just start talking. You can end the call
            whenever you want.
          </p>
          <Button
            variant="primary"
            onClick={handleStart}
            disabled={status.value === "connecting"}
          >
            {status.value === "connecting" ? "connecting…" : "start talking →"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fyv-grid-bg frame"
      data-screen-label="session"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top bar (wordmark lives in the root layout) */}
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
              animation:
                "fyv-breathe 1800ms var(--fyv-ease-breath) infinite",
            }}
          />
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {timestamp ?? "00:00"}
          </span>
        </div>
      </div>

      {/* Hero waveform */}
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
          {thinking ? "thinking about what you said" : "listening"}
        </div>
      </div>

      {/* Transcript ribbon */}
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
        {transcript.map((m, i) => {
          const isYou = m.who === "you";
          const isLast = i === transcript.length - 1;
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
                  color: isLast
                    ? "var(--fyv-accent)"
                    : "var(--fyv-fg-quiet)",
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
                {m.text}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          padding: "0 48px 36px",
          zIndex: 3,
        }}
      >
        <TextLink
          href="#"
          onClick={(e) => {
            e.preventDefault();
            void handleEnd();
          }}
        >
          end session
        </TextLink>
      </div>
    </div>
  );
}
