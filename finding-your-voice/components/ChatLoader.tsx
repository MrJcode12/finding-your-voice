"use client";

import dynamic from "next/dynamic";
import type { EviConnectProps } from "@/lib/evi-types";

/**
 * `VoiceProvider` reaches into `window`/`MediaDevices` at mount, so `Chat` must
 * not render on the server. This thin wrapper is the client/SSR boundary — do
 * not inline it into server pages.
 */
const Chat = dynamic(() => import("./Chat"), { ssr: false });

export default function ChatLoader(props: EviConnectProps) {
  return <Chat {...props} />;
}
