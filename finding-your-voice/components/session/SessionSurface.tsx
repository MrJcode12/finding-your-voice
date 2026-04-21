"use client";

import * as React from "react";
import {
  useCallDurationTimestamp,
  useMicFft,
  useVoice,
  type ConnectOptions,
} from "@humeai/voice-react";
import { useRouter } from "next/navigation";
import { useKaiName, useName } from "@/utils/fyv-profile";
import type { EviConnectProps } from "@/lib/evi-types";
import { HeroWaveform } from "./HeroWaveform";
import { SessionStartScreen } from "./SessionStartScreen";
import { SessionTopBar } from "./SessionTopBar";
import { TranscriptRibbon } from "./TranscriptRibbon";
import { useThinking, useTranscript } from "./useVoiceSession";

export default function SessionSurface(props: EviConnectProps) {
  const router = useRouter();
  const { status, connect, disconnect, messages, isPlaying } = useVoice();
  const fft = useMicFft();
  // Duration is tracked internally (for the scorecard) but intentionally not
  // surfaced in-session — watching a clock count up creates implicit pressure.
  const _timestamp = useCallDurationTimestamp();
  void _timestamp;
  const [kaiName] = useKaiName();
  const [userName] = useName();

  const transcript = useTranscript(messages);
  const thinking = useThinking(status, messages, isPlaying);

  const displayKaiName = kaiName || "Kai";
  const kaiLabel = displayKaiName.toLowerCase();

  const handleStart = React.useCallback(() => {
    // Variables interpolate into the Hume system prompt ({{user_name}}, etc.).
    // Keys must match the prompt exactly or Hume leaves the raw placeholder in
    // place. Sent with the initial handshake — equivalent to firing
    // `sendSessionSettings` immediately after connect, minus the race.
    const variables = {
      user_name: userName || "friend",
      ai_name: displayKaiName,
      datetime: new Date().toLocaleString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const sessionSettings = {
      type: "session_settings" as const,
      ...(props.sessionSettings ?? {}),
      variables: {
        ...(props.sessionSettings?.variables ?? {}),
        ...variables,
      },
    };
    const connectOptions: ConnectOptions = {
      auth:
        props.apiKey != null
          ? { type: "apiKey", value: props.apiKey }
          : { type: "accessToken", value: props.accessToken },
      sessionSettings,
      configId: process.env.NEXT_PUBLIC_HUME_CONFIG_ID,
    };
    // Failures surface through `status.value`; the UI reflects them there.
    connect(connectOptions).catch(() => {});
  }, [connect, props, userName, displayKaiName]);

  const handleEnd = React.useCallback(async () => {
    await disconnect();
    router.push("/scorecard");
  }, [disconnect, router]);

  if (status.value !== "connected") {
    return (
      <SessionStartScreen
        kaiName={displayKaiName}
        connecting={status.value === "connecting"}
        onStart={handleStart}
      />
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
      <SessionTopBar onEnd={() => void handleEnd()} />
      <HeroWaveform fft={fft} thinking={thinking} kaiLabel={kaiLabel} isPlaying={isPlaying} />
      <TranscriptRibbon entries={transcript} kaiLabel={kaiLabel} />
    </div>
  );
}
