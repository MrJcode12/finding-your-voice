"use client";

import * as React from "react";
import {
  useCallDurationTimestamp,
  useMicFft,
  useVoice,
  type ConnectOptions,
} from "@humeai/voice-react";
import { useRouter } from "next/navigation";
import { useAccent, useKaiName, useName } from "@/utils/fyv-profile";
import {
  isPushback,
  saveSessionSnapshot,
  type MessageEntry,
} from "@/utils/session-capture";
import type { EviConnectProps } from "@/lib/evi-types";
import { HeroWaveform } from "./HeroWaveform";
import { MicControl } from "./MicControl";
import { SessionStartScreen } from "./SessionStartScreen";
import { SessionTopBar } from "./SessionTopBar";
import { TranscriptRibbon } from "./TranscriptRibbon";
import { useThinking, useTranscript } from "./useVoiceSession";

export default function SessionSurface(props: EviConnectProps) {
  const router = useRouter();
  const { status, connect, disconnect, messages, isPlaying, isMuted, mute, unmute } = useVoice();
  const fft = useMicFft();
  // Duration is tracked internally (for the scorecard) but intentionally not
  // surfaced in-session — watching a clock count up creates implicit pressure.
  const _timestamp = useCallDurationTimestamp();
  void _timestamp;
  const [kaiName] = useKaiName();
  const [userName] = useName();
  const [accent] = useAccent();

  const transcript = useTranscript(messages);
  const thinking = useThinking(status, messages, isPlaying);

  const displayKaiName = kaiName || "Kai";
  const kaiLabel = displayKaiName.toLowerCase();

  // Capture pipeline — runs entirely in-memory during the session.
  //
  // `messageHistory` mirrors useTranscript's message-shaping but keeps every
  // entry (not just the last N) with timestamps for the scorecard. We compute
  // both messageHistory and pushbackCount from `messages` every render — they
  // are pure derivations of a ref-stable array, so this is cheap and avoids
  // the double-count foot-gun of an onMessage-side incrementing counter.
  const messageHistory = React.useMemo<MessageEntry[]>(() => {
    const out: MessageEntry[] = [];
    for (const m of messages) {
      if (m.type === "user_message" && m.message?.content) {
        out.push({ who: "you", text: m.message.content });
      } else if (m.type === "assistant_message" && m.message?.content) {
        out.push({ who: "kai", text: m.message.content });
      }
    }
    return out;
  }, [messages]);

  const pushbackCount = React.useMemo(
    () =>
      messageHistory.reduce(
        (acc, m) => (m.who === "you" && isPushback(m.text) ? acc + 1 : acc),
        0,
      ),
    [messageHistory],
  );

  // `sessionStartedAt` latches on the first "connected" transition so we don't
  // retroactively move it when the hook re-runs.
  const startedAtRef = React.useRef<number | null>(null);
  // Latches once we've ever been connected, so the Hume-initiated-disconnect
  // effect below knows the difference between "fresh page load" (not yet
  // connected) and "was in a conversation, Hume hung up."
  const wasConnectedRef = React.useRef(false);
  // Guards against both the user-initiated end path AND the Hume-initiated
  // disconnect effect racing to snapshot + navigate. Whichever fires first
  // wins; the other short-circuits.
  const hasEndedRef = React.useRef(false);
  // Captures snapshot inputs in a ref so the Hume-disconnect effect can read
  // the latest values without re-subscribing on every message.
  const endInputsRef = React.useRef({
    userName,
    displayKaiName,
    accent,
  });
  endInputsRef.current = { userName, displayKaiName, accent };

  // Hume's VoiceProvider resets `messages` to [] on disconnect, which would
  // clobber the derived `messageHistory` before our snapshot effect reads it
  // — leaving us with an empty transcript and the scorecard falling back to
  // the "no user turns" empty state. Latch into refs that only grow so we
  // always snapshot the richest view we've seen.
  const latchedHistoryRef = React.useRef<MessageEntry[]>([]);
  const latchedPushbackRef = React.useRef(0);
  React.useEffect(() => {
    if (messageHistory.length >= latchedHistoryRef.current.length) {
      latchedHistoryRef.current = messageHistory;
      latchedPushbackRef.current = pushbackCount;
    }
  }, [messageHistory, pushbackCount]);

  React.useEffect(() => {
    if (status.value === "connected") {
      wasConnectedRef.current = true;
      if (startedAtRef.current == null) {
        startedAtRef.current = Date.now();
      }
    }
  }, [status.value]);

  // Hume-initiated disconnect (timeout, server-closed, network error) — mirror
  // the user-initiated end path: snapshot and route to /closing. Without this,
  // the render below falls through to SessionStartScreen because
  // `status.value !== "connected"`, stranding the user with no summary.
  React.useEffect(() => {
    if (hasEndedRef.current) return;
    if (!wasConnectedRef.current) return;
    if (status.value === "connected" || status.value === "connecting") return;
    hasEndedRef.current = true;
    const inputs = endInputsRef.current;
    saveSessionSnapshot({
      startedAt: startedAtRef.current ?? Date.now(),
      endedAt: Date.now(),
      userName: inputs.userName || "",
      kaiName: inputs.displayKaiName,
      accent: inputs.accent,
      pushbackCount: latchedPushbackRef.current,
      messageHistory: latchedHistoryRef.current,
    });
    router.push("/closing");
  }, [status.value, router]);

  const handleStart = React.useCallback(() => {
    // Variables interpolate into the Hume system prompt ({{user_name}}, etc.).
    // Keys must match the prompt exactly or Hume leaves the raw placeholder in
    // place. Sent with the initial handshake — equivalent to firing
    // `sendSessionSettings` immediately after connect, minus the race.
    const variables = {
      user_name: userName || "friend",
      ai_name: displayKaiName,
      user_color: accent,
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
  }, [connect, props, userName, displayKaiName, accent]);

  const handleEnd = React.useCallback(async () => {
    if (hasEndedRef.current) return;
    hasEndedRef.current = true;
    // Snapshot BEFORE disconnect+navigate — VoiceProvider unmounts and the
    // messages array disappears with it. Reads from the latched refs so a
    // race with Hume's own disconnect (which clears `messages`) can't
    // clobber the snapshot to empty.
    saveSessionSnapshot({
      startedAt: startedAtRef.current ?? Date.now(),
      endedAt: Date.now(),
      userName: userName || "",
      kaiName: displayKaiName,
      accent,
      pushbackCount: latchedPushbackRef.current,
      messageHistory: latchedHistoryRef.current,
    });
    await disconnect();
    router.push("/closing");
  }, [disconnect, router, userName, displayKaiName, accent]);

  if (status.value !== "connected") {
    // Hume-disconnect path is mid-navigating to /closing; don't flash the
    // start screen on the way out.
    if (hasEndedRef.current || wasConnectedRef.current) {
      return null;
    }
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
      <HeroWaveform
        fft={fft}
        thinking={thinking}
        kaiLabel={kaiLabel}
        isPlaying={isPlaying}
        isMuted={isMuted}
      />
      <TranscriptRibbon entries={transcript} kaiLabel={kaiLabel} />
      <MicControl
        muted={isMuted}
        onToggle={() => (isMuted ? unmute() : mute())}
      />
    </div>
  );
}
