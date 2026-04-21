"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AmbientOrbs,
  BackButton,
  Button,
  Card,
  Eyebrow,
  Input,
} from "@/components/fyv";
import {
  ACCENTS,
  ACCENT_COLORS,
  useAccent,
  useKaiName,
  useName,
} from "@/utils/fyv-profile";

export default function PersonalizationPage() {
  const router = useRouter();
  const [accent, setAccent] = useAccent();
  const [name, setName] = useName();
  const [kaiName, setKaiName] = useKaiName();

  return (
    <div
      className="fyv-grid-bg frame"
      data-screen-label="start"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 48,
        position: "relative",
      }}
    >
      <AmbientOrbs variant="circles" />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: 560,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 48,
        }}
      >
        <BackButton
          onClick={() => router.push("/")}
          style={{ alignSelf: "flex-start", marginBottom: -24 }}
        />
        <div style={{ textAlign: "center" }}>
          <Eyebrow
            style={{
              marginBottom: 16,
              animation: "fyv-fade-up 600ms var(--fyv-ease-out) both",
            }}
          >
            Before we start
          </Eyebrow>
          <h1
            className="fyv-display"
            style={{
              margin: 0,
              marginBottom: 14,
              animation: "fyv-fade-up 600ms var(--fyv-ease-out) 120ms both",
            }}
          >
            you&apos;re <span className="fyv-highlight-paint">safe here</span>.
          </h1>
          <p
            style={{
              color: "var(--fyv-fg-muted)",
              fontSize: 16,
              margin: 0,
              animation: "fyv-fade-up 600ms var(--fyv-ease-out) 280ms both",
            }}
          >
            Just three quick things so your friend knows how to talk to you.
          </p>
        </div>

        <Card
          style={{
            width: "100%",
            padding: 36,
            display: "flex",
            flexDirection: "column",
            gap: 24,
            animation: "fyv-fade-up 800ms var(--fyv-ease-out) 420ms both",
          }}
        >
          <Input
            label="what's your name?"
            value={name}
            onChange={setName}
            placeholder="Maya"
            autoFocus
          />
          <Input
            label="what should your voice friend be called?"
            value={kaiName}
            onChange={setKaiName}
            placeholder="Kai"
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              marginTop: 8,
            }}
          >
            <label
              style={{ fontSize: 13, color: "var(--fyv-fg-muted)" }}
            >
              pick a color for your voice
            </label>
            <div style={{ display: "flex", gap: 20 }}>
              {ACCENTS.map((id) => (
                <button
                  key={id}
                  onClick={() => setAccent(id)}
                  aria-label={id}
                  aria-pressed={accent === id}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 999,
                    background: ACCENT_COLORS[id],
                    border: 0,
                    cursor: "pointer",
                    position: "relative",
                    padding: 0,
                    transition:
                      "transform 200ms cubic-bezier(0.22,1,0.36,1)",
                    transform:
                      accent === id ? "scale(1.08)" : "scale(1)",
                    boxShadow:
                      accent === id
                        ? "0 0 0 3px var(--fyv-bg), 0 0 0 5px var(--fyv-fg)"
                        : "none",
                  }}
                />
              ))}
            </div>
          </div>
        </Card>

        <div
          style={{
            animation: "fyv-fade-up 700ms var(--fyv-ease-out) 640ms both",
          }}
        >
          <Button variant="primary" onClick={() => router.push("/session")}>
            Let&apos;s go →
          </Button>
        </div>
      </div>
    </div>
  );
}
