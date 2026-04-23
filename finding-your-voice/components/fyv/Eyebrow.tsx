import * as React from "react";

export const Eyebrow = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ style, ...rest }, ref) => (
  <div
    ref={ref}
    style={{
      fontSize: 11,
      fontWeight: 500,
      letterSpacing: "0.22em",
      textTransform: "uppercase",
      color: "var(--fyv-accent)",
      ...style,
    }}
    {...rest}
  />
));
Eyebrow.displayName = "FyvEyebrow";
