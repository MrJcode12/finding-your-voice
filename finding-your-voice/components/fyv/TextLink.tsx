"use client";

import * as React from "react";

export interface TextLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "style"> {
  style?: React.CSSProperties;
}

export const TextLink = React.forwardRef<HTMLAnchorElement, TextLinkProps>(
  ({ style, onMouseEnter, onMouseLeave, href = "#", ...rest }, ref) => {
    const baseStyle: React.CSSProperties = {
      color: "var(--fyv-fg-muted)",
      fontSize: 13,
      textDecoration: "none",
      borderBottom: "1px solid var(--fyv-border-strong)",
      paddingBottom: 2,
      transition: "all 160ms ease",
      ...style,
    };
    return (
      <a
        ref={ref}
        href={href}
        style={baseStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = "var(--fyv-fg)";
          e.currentTarget.style.borderBottomColor = "var(--fyv-fg)";
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = "var(--fyv-fg-muted)";
          e.currentTarget.style.borderBottomColor = "var(--fyv-border-strong)";
          onMouseLeave?.(e);
        }}
        {...rest}
      />
    );
  },
);
TextLink.displayName = "FyvTextLink";
