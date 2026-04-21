"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AmbientOrbs, BackButton, Button } from "@/components/fyv";

export interface SessionStartScreenProps {
  kaiName: string;
  connecting: boolean;
  onStart: () => void;
}

export function SessionStartScreen({
  kaiName,
  connecting,
  onStart,
}: SessionStartScreenProps) {
  const router = useRouter();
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
        position: "relative",
      }}
    >
      <AmbientOrbs variant="circles" />
      <div
        style={{
          position: "relative",
          zIndex: 1,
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
          <span style={{ color: "var(--fyv-accent)", fontWeight: 500 }}>
            {kaiName}
          </span>{" "}
          access to your mic, and just start talking. You can end the call
          whenever you want.
        </p>
        <Button variant="primary" onClick={onStart} disabled={connecting}>
          {connecting ? "connecting…" : "start talking →"}
        </Button>
      </div>
    </div>
  );
}
