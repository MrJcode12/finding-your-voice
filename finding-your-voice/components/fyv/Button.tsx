"use client";

import * as React from "react";

type Variant = "primary" | "accent" | "ghost" | "outline";

export interface FyvButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "style"> {
  variant?: Variant;
  style?: React.CSSProperties;
}

const base: React.CSSProperties = {
  fontFamily: "var(--fyv-font-sans)",
  fontSize: 16,
  fontWeight: 500,
  letterSpacing: "-0.01em",
  padding: "14px 28px",
  borderRadius: 999,
  cursor: "pointer",
  border: 0,
  transition: "all 200ms var(--fyv-ease-out)",
};

const variants: Record<Variant, React.CSSProperties> = {
  primary: { background: "var(--fyv-fg)", color: "#fff" },
  accent: { background: "var(--fyv-accent)", color: "#fff" },
  ghost: {
    background: "transparent",
    color: "var(--fyv-fg)",
    border: "1px solid var(--fyv-border-strong)",
  },
  outline: {
    background: "transparent",
    color: "var(--fyv-fg)",
    border: "1px solid var(--fyv-fg)",
    borderRadius: 4,
    padding: "13px 22px",
    fontSize: 12,
    letterSpacing: "0.18em",
    textTransform: "uppercase",
  },
};

export const Button = React.forwardRef<HTMLButtonElement, FyvButtonProps>(
  ({ variant = "primary", style, onMouseEnter, onMouseLeave, ...rest }, ref) => {
    const handleEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.transform = "translateY(-1px)";
      if (variant === "accent") {
        e.currentTarget.style.boxShadow = "0 0 0 6px var(--fyv-accent-soft)";
      } else if (variant === "outline") {
        e.currentTarget.style.background = "var(--fyv-fg)";
        e.currentTarget.style.color = "var(--fyv-bg)";
      } else {
        e.currentTarget.style.boxShadow = "var(--fyv-shadow-lift)";
      }
      onMouseEnter?.(e);
    };
    const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "none";
      if (variant === "outline") {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.color = "var(--fyv-fg)";
      }
      onMouseLeave?.(e);
    };
    return (
      <button
        ref={ref}
        style={{ ...base, ...variants[variant], ...style }}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        {...rest}
      />
    );
  },
);
Button.displayName = "FyvButton";
