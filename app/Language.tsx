"use client";

import { createContext, useContext, useLayoutEffect, useSyncExternalStore } from "react";

const Language = createContext({ ar: false, toggle: () => {} });
export const useLanguage = () => useContext(Language);

const key = "portfolio-language";
let fallback: boolean | undefined;
function readLanguage() {
  if (fallback !== undefined) return fallback;
  try { return localStorage.getItem(key) === "ar"; }
  catch { return false; }
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("language-switch", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("language-switch", update);
  };
}
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const ar = useSyncExternalStore(subscribe, readLanguage, () => false);
  useLayoutEffect(() => {
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
  }, [ar]);
  function toggle() {
    try {
      localStorage.setItem(key, ar ? "en" : "ar");
      fallback = undefined;
    } catch { fallback = !ar; }
    window.dispatchEvent(new Event("language-switch"));
  }
  return <Language.Provider value={{ ar, toggle }}>{children}</Language.Provider>;
}

export function T({ en, ar }: { en: React.ReactNode; ar: React.ReactNode }) {
  return (
    <>
      <span className="lang-en">{en}</span>
      <span className="lang-ar">{ar}</span>
    </>
  );
}

export function LanguageButton() {
  const {ar, toggle} = useLanguage();
  const label = ar ? "Switch to English" : "التبديل إلى العربية";
  return (
    <button type="button" className="language-button" title={label} aria-label={label}
      lang={ar ? "en" : "ar"} onClick={toggle}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"/>
        <ellipse cx="12" cy="12" rx="4.2" ry="9.5"/>
        <path d="M2.5 12h19"/>
      </svg>
    </button>
  );
}
