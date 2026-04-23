"use client";

import * as React from "react";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label?: string;
  onChange?: (value: string) => void;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, onChange, onFocus, onBlur, value, placeholder, autoFocus, id, ...rest }, ref) => {
    const [focused, setFocused] = React.useState(false);
    const autoId = React.useId();
    const inputId = id ?? autoId;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
        {label && (
          <label
            htmlFor={inputId}
            style={{ fontSize: 13, color: "var(--fyv-fg-muted)" }}
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={{
            fontFamily: "var(--fyv-font-sans)",
            fontSize: 17,
            fontWeight: 400,
            background: "#fff",
            border: `1px solid ${focused ? "var(--fyv-accent)" : "var(--fyv-border-strong)"}`,
            boxShadow: focused
              ? "0 0 0 3px var(--fyv-accent-soft)"
              : "var(--fyv-shadow-soft)",
            borderRadius: 10,
            padding: "14px 16px",
            color: "var(--fyv-fg)",
            outline: "none",
            transition: "all 160ms ease",
            width: "100%",
            boxSizing: "border-box",
          }}
          {...rest}
        />
      </div>
    );
  },
);
Input.displayName = "FyvInput";
