"use client";

import * as React from "react";
import {
  useCallDurationTimestamp,
  useMicFft,
  useVoice,
  type ConnectOptions,
} from "@humeai/voice-react";
import { useRouter } from "next/navigation";
import { TextLink } from "@/components/fyv";
import { useKaiName } from "@/utils/fyv-profile";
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
  const timestamp = useCallDurationTimestamp();
  const [kaiName] = useKaiName();

  const transcript = useTranscript(messages);
  const thinking = useThinking(status, messages, isPlaying);

  const displayKaiName = kaiName || "Kai";
  const kaiLabel = displayKaiName.toLowerCase();

  const handleStart = React.useCallback(() => {
    const connectOptions: ConnectOptions = {
      auth:
        props.apiKey != null
          ? { type: "apiKey", value: props.apiKey }
          : { type: "accessToken", value: props.accessToken },
      ...(props.sessionSettings != null && {
        sessionSettings: props.sessionSettings,
      }),
      configId: process.env.NEXT_PUBLIC_HUME_CONFIG_ID,
    };
    // Failures surface through `status.value`; the UI reflects them there.
    connect(connectOptions).catch(() => {});
  }, [connect, props]);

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
      <SessionTopBar timestamp={timestamp ?? "00:00"} />
      <HeroWaveform fft={fft} thinking={thinking} kaiLabel={kaiLabel} isPlaying={isPlaying} />
      <TranscriptRibbon entries={transcript} kaiLabel={kaiLabel} />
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
