import * as React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ active = false, style, ...rest }, ref) => (
    <span
      ref={ref}
      style={{
        fontFamily: "var(--fyv-font-sans)",
        fontSize: 11,
        fontWeight: 500,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: active ? "var(--fyv-accent)" : "var(--fyv-fg-muted)",
        border: `1px solid ${active ? "var(--fyv-accent)" : "var(--fyv-border-strong)"}`,
        background: active ? "var(--fyv-accent-wash)" : "transparent",
        borderRadius: 6,
        padding: "7px 11px",
        display: "inline-block",
        ...style,
      }}
      {...rest}
    />
  ),
);
Badge.displayName = "FyvBadge";
