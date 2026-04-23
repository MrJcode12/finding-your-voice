import * as React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hero?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ hero = false, style, ...rest }, ref) => (
    <div
      ref={ref}
      style={{
        background: "#fff",
        border: "1px solid var(--fyv-border)",
        borderRadius: hero ? 24 : 16,
        padding: hero ? "56px 48px" : 24,
        boxShadow: hero ? "var(--fyv-shadow-hero)" : "var(--fyv-shadow-soft)",
        ...style,
      }}
      {...rest}
    />
  ),
);
Card.displayName = "FyvCard";
