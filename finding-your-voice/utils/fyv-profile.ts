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

const DEFAULT_ACCENT: Accent = "lilac";
const DEFAULT_KAI_NAME = "Kai";

const KEY_ACCENT = "fyv-accent";
const KEY_NAME = "fyv-name";
const KEY_KAI_NAME = "fyv-kai-name";

function isAccent(v: unknown): v is Accent {
  return typeof v === "string" && (ACCENTS as readonly string[]).includes(v);
}

function readLocal(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
    // `storage` only fires cross-tab; dispatch a synthetic same-tab event so
    // all subscribers on this page re-read.
    window.dispatchEvent(new StorageEvent("storage", { key, newValue: value }));
  } catch {
    // quota exceeded / private mode — silently ignore
  }
}

function subscribeToStorage(key: string, listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: StorageEvent) => {
    if (e.key === null || e.key === key) listener();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

/**
 * Reads `key` from localStorage and stays subscribed to both cross-tab and
 * same-tab updates. SSR renders return the provided `serverDefault` so the
 * first client paint matches the server HTML (no hydration mismatch).
 */
function useLocalStorage(
  key: string,
  serverDefault: string,
): [string, (next: string) => void] {
  const subscribe = React.useCallback(
    (listener: () => void) => subscribeToStorage(key, listener),
    [key],
  );
  const getSnapshot = React.useCallback(
    () => readLocal(key) ?? serverDefault,
    [key, serverDefault],
  );
  const getServerSnapshot = React.useCallback(() => serverDefault, [serverDefault]);

  const value = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setValue = React.useCallback(
    (next: string) => writeLocal(key, next),
    [key],
  );

  return [value, setValue];
}

export function useAccent(): [Accent, (next: Accent) => void] {
  const [raw, setRaw] = useLocalStorage(KEY_ACCENT, DEFAULT_ACCENT);
  const accent: Accent = isAccent(raw) ? raw : DEFAULT_ACCENT;

  React.useEffect(() => {
    document.documentElement.dataset.accent = accent;
  }, [accent]);

  const setAccent = React.useCallback(
    (next: Accent) => setRaw(next),
    [setRaw],
  );

  return [accent, setAccent];
}

export function useName() {
  return useLocalStorage(KEY_NAME, "");
}

export function useKaiName() {
  return useLocalStorage(KEY_KAI_NAME, DEFAULT_KAI_NAME);
}
