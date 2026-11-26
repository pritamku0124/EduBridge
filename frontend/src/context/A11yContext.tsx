// Accessibility preferences. Each one toggles a class on <html>, and index.css does the rest.
// Stored per device in localStorage (a convenience: losing it is harmless).
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface A11ySettings {
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  readableSpacing: boolean;
}

const KEY = "lb_a11y";
const DEFAULTS: A11ySettings = { largeText: false, highContrast: false, reduceMotion: false, readableSpacing: false };

const CLASS_FOR: Record<keyof A11ySettings, string> = {
  largeText: "a11y-large-text",
  highContrast: "a11y-high-contrast",
  reduceMotion: "a11y-reduce-motion",
  readableSpacing: "a11y-readable",
};

interface A11yContextValue {
  settings: A11ySettings;
  update: (key: keyof A11ySettings, value: boolean) => void;
}

const A11yContext = createContext<A11yContextValue | null>(null);

export function A11yProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(() => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return DEFAULTS; }
  });

  useEffect(() => {
    const root = document.documentElement;
    (Object.keys(CLASS_FOR) as (keyof A11ySettings)[]).forEach((k) => root.classList.toggle(CLASS_FOR[k], settings[k]));
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* ignore */ }
  }, [settings]);

  const value = useMemo(
    () => ({ settings, update: (key: keyof A11ySettings, v: boolean) => setSettings((s) => ({ ...s, [key]: v })) }),
    [settings],
  );
  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export function useA11y(): A11yContextValue {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y must be used inside <A11yProvider>");
  return ctx;
}
