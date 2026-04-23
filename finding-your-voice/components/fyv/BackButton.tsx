"use client";

import * as React from "react";

export interface BackButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label?: string;
}

export const BackButton = React.forwardRef<HTMLButtonElement, BackButtonProps>(
  ({ label = "back", style, onMouseEnter, onMouseLeave, ...rest }, ref) => (
    <button
      ref={ref}
      aria-label="Back"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 16px 10px 12px",
        background: "rgba(255,255,255,0.7)",
        border: "1px solid var(--fyv-border)",
        borderRadius: 999,
        fontFamily: "var(--fyv-font-sans)",
        fontSize: 14,
        fontWeight: 500,
        color: "var(--fyv-fg-muted)",
        cursor: "pointer",
        backdropFilter: "blur(8px)",
        transition: "all 200ms var(--fyv-ease-out)",
        animation: "fyv-fade-in 600ms var(--fyv-ease-out) both",
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = "var(--fyv-fg)";
        e.currentTarget.style.background = "#fff";
        e.currentTarget.style.transform = "translateX(-2px)";
        e.currentTarget.style.boxShadow = "var(--fyv-shadow-soft)";
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = "var(--fyv-fg-muted)";
        e.currentTarget.style.background = "rgba(255,255,255,0.7)";
        e.currentTarget.style.transform = "translateX(0)";
        e.currentTarget.style.boxShadow = "none";
        onMouseLeave?.(e);
      }}
      {...rest}
    >
      <span style={{ fontSize: 18, lineHeight: 1 }}>←</span>
      <span style={{ lineHeight: 1 }}>{label}</span>
    </button>
  ),
);
BackButton.displayName = "FyvBackButton";
