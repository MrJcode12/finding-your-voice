"use client";

import * as React from "react";
import { useVoice } from "@humeai/voice-react";
import type { TranscriptEntry } from "./TranscriptRibbon";

const MAX_VISIBLE_TRANSCRIPT = 3;

type VoiceMessages = ReturnType<typeof useVoice>["messages"];
type VoiceStatus = ReturnType<typeof useVoice>["status"];

export function useTranscript(messages: VoiceMessages): TranscriptEntry[] {
  return React.useMemo(() => {
    const entries: TranscriptEntry[] = [];
    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
      if (m.type === "user_message" && m.message?.content) {
        entries.push({ id: i, who: "you", text: m.message.content });
      } else if (m.type === "assistant_message" && m.message?.content) {
        entries.push({ id: i, who: "kai", text: m.message.content });
      }
    }
    return entries.slice(-MAX_VISIBLE_TRANSCRIPT);
  }, [messages]);
}

/**
 * Thinking = connected, last visible message is from the user, and the
 * assistant hasn't started playing yet. Tracks the gap between end-of-user-turn
 * and first assistant audio so we can render a "thinking" affordance.
 */
export function useThinking(
  status: VoiceStatus,
  messages: VoiceMessages,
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
