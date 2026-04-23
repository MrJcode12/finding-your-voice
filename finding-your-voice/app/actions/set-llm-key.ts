"use server";

import { HumeClient } from "hume";
import { ipFromRequestContext } from "@/lib/client-ip";
import { check, POLICIES } from "@/lib/rate-limit";

const hume = new HumeClient({
  apiKey: process.env.HUME_API_KEY!,
});

export async function setLlmKeyForChat(chatId: string) {
  const languageModelApiKey = process.env.SUPPLEMENTAL_LLM_API_KEY;
  if (!languageModelApiKey) return;

  // Server actions are POSTed by the client — same blast radius as a route
  // handler. Bucket per IP so a hot client can't spam Hume's control plane.
  const ip = await ipFromRequestContext();
  const limit = check(`set-llm-key:${ip}`, POLICIES.setLlmKey);
  if (!limit.ok) return;

  await hume.empathicVoice.controlPlane.send(chatId, {
    type: "session_settings",
    languageModelApiKey,
  });
}
