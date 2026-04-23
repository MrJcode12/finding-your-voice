"use client";

import { VoiceProvider } from "@humeai/voice-react";
import SessionSurface from "./session/SessionSurface";
import { setLlmKeyForChat } from "@/app/actions/set-llm-key";
import { recordVoiceEvent } from "@/utils/e2e-hooks";
import type { EviConnectProps } from "@/lib/evi-types";

export default function Chat(props: EviConnectProps) {
  return (
    <VoiceProvider
      onMessage={async (msg) => {
        recordVoiceEvent(msg);
        if (msg.type === "chat_metadata" && msg.chatId) {
          await setLlmKeyForChat(msg.chatId);
        }
      }}
    >
      <SessionSurface {...props} />
    </VoiceProvider>
  );
}
