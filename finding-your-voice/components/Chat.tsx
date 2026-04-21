"use client";

import { VoiceProvider } from "@humeai/voice-react";
import SessionSurface from "./session/SessionSurface";
import { setLlmKeyForChat } from "@/app/actions/set-llm-key";
import { recordVoiceEvent } from "@/utils/e2e-hooks";
import type { Hume } from "hume";

type ChatProps = (
  | { accessToken: string; apiKey?: never }
  | { apiKey: string; accessToken?: never }
) & {
  sessionSettings?: Hume.empathicVoice.SessionSettings;
};

export default function ClientComponent({
  accessToken,
  apiKey,
  sessionSettings,
}: ChatProps) {
  return (
    <VoiceProvider
      onMessage={async (msg) => {
        recordVoiceEvent(msg);
        if (msg.type === "chat_metadata" && msg.chatId) {
          await setLlmKeyForChat(msg.chatId);
        }
      }}
    >
      <SessionSurface
        {...(apiKey != null ? { apiKey } : { accessToken: accessToken! })}
        sessionSettings={sessionSettings}
      />
    </VoiceProvider>
  );
}
