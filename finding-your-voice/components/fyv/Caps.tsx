import * as React from "react";

export interface CapsProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
}

export const Caps = React.forwardRef<HTMLDivElement, CapsProps>(
  ({ color, style, ...rest }, ref) => (
    <div
      ref={ref}
      style={{
        fontSize: 11,
        fontWeight: 500,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: color ?? "var(--fyv-accent)",
        ...style,
      }}
      {...rest}
    />
  ),
);
Caps.displayName = "FyvCaps";
