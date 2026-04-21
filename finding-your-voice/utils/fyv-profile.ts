"use client";

import * as React from "react";

export const ACCENTS = ["lilac", "sky", "leaf", "mango", "pink"] as const;
export type Accent = (typeof ACCENTS)[number];

export const ACCENT_COLORS: Record<Accent, string> = {
  lilac: "#8B7DFF",
  sky: "#5AA9F6",
  leaf: "#39C179",
  mango: "#FF9A3C",
  pink: "#EC7BA8",
};

const KEY_ACCENT = "fyv-accent";
const KEY_NAME = "fyv-name";
const KEY_KAI_NAME = "fyv-kai-name";

function isAccent(v: unknown): v is Accent {
  return typeof v === "string" && (ACCENTS as readonly string[]).includes(v);
}

function readLS(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLS(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore (private mode, quota, etc.)
  }
}

/**
 * Reads accent from localStorage, keeps document.documentElement.dataset.accent
 * in sync, and returns a setter that persists. Default accent is "lilac"
 * (matches the SSR default set in layout.tsx).
 */
export function useAccent(): [Accent, (next: Accent) => void] {
  const [accent, setAccentState] = React.useState<Accent>("lilac");

  React.useEffect(() => {
    const stored = readLS(KEY_ACCENT);
    if (isAccent(stored)) {
      setAccentState(stored);
      document.documentElement.dataset.accent = stored;
    } else {
      document.documentElement.dataset.accent = "lilac";
    }
  }, []);

  const setAccent = React.useCallback((next: Accent) => {
    setAccentState(next);
    document.documentElement.dataset.accent = next;
    writeLS(KEY_ACCENT, next);
  }, []);

  return [accent, setAccent];
}

/** Simple persisted string — used for user name + Kai's name. */
function usePersistedString(
  key: string,
  initial: string,
): [string, (next: string) => void] {
  const [value, setValue] = React.useState(initial);
  React.useEffect(() => {
    const stored = readLS(key);
    if (stored != null) setValue(stored);
  }, [key]);
  const set = React.useCallback(
    (next: string) => {
      setValue(next);
      writeLS(key, next);
    },
    [key],
  );
  return [value, set];
}

export const useName = () => usePersistedString(KEY_NAME, "");
export const useKaiName = () => usePersistedString(KEY_KAI_NAME, "Kai");
