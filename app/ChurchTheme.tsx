"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_CHURCH_THEME } from "./lib/churchTheme";
import type { ChurchThemeSettings } from "./lib/churchTheme";
import { supabase } from "./lib/supabase";

type ChurchThemeContextValue = {
  settings: ChurchThemeSettings;
  loadError: string;
};

const ChurchThemeContext = createContext<ChurchThemeContextValue>({
  settings: DEFAULT_CHURCH_THEME,
  loadError: "",
});

export function useChurchTheme() {
  return useContext(ChurchThemeContext);
}

export default function ChurchThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, setSettings] =
    useState<ChurchThemeSettings>(DEFAULT_CHURCH_THEME);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTheme() {
      try {
        const { data, error } = await supabase
          .from("church_settings")
          .select("theme_year, theme_text, hero_headline")
          .eq("id", 1)
          .maybeSingle();

        if (error) {
          console.error("Church theme loading error:", {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint,
          });
          if (active) {
            setLoadError(
              "The saved church theme could not be loaded. Showing the default theme."
            );
          }
          return;
        }

        if (
          !data ||
          !Number.isInteger(Number(data.theme_year)) ||
          Number(data.theme_year) < 2000 ||
          Number(data.theme_year) > 9999 ||
          typeof data.theme_text !== "string" ||
          !data.theme_text.trim() ||
          data.theme_text.trim().length > 300 ||
          typeof data.hero_headline !== "string" ||
          !data.hero_headline.trim() ||
          data.hero_headline.trim().length > 300
        ) {
          console.error("Church theme settings are missing or invalid.");
          if (active) {
            setLoadError(
              "The saved church theme is unavailable. Showing the default theme."
            );
          }
          return;
        }

        if (active) {
          setSettings({
            theme_year: Number(data.theme_year),
            theme_text: data.theme_text.trim(),
            hero_headline: data.hero_headline.trim(),
          });
        }
      } catch (error) {
        console.error("Church theme loading error:", error);
        if (active) {
          setLoadError(
            "The saved church theme could not be loaded. Showing the default theme."
          );
        }
      }
    }

    void loadTheme();

    return () => {
      active = false;
    };
  }, []);

  return (
    <ChurchThemeContext.Provider value={{ settings, loadError }}>
      {children}
    </ChurchThemeContext.Provider>
  );
}

export function ChurchThemeBanner() {
  const { settings, loadError } = useChurchTheme();

  return (
    <div className="mx-auto mb-6 flex max-w-full flex-col overflow-hidden rounded-md border border-yellow-400/30 bg-black/30 p-3 sm:mb-7 sm:flex-row sm:items-center sm:p-0 lg:mx-0">
      <span className="relative z-10 mb-2 shrink-0 self-start bg-yellow-400 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-gray-950 sm:mb-0 sm:py-2 sm:text-xs">
        THEME {settings.theme_year}
      </span>

      <div className="min-w-0 flex-1 overflow-hidden">
        <p className="px-1 text-xs font-semibold leading-relaxed text-white sm:hidden">
          {settings.theme_text}
        </p>
        <div className="news-ticker-track hidden w-max items-center sm:flex">
          {Array.from({ length: 4 }).map((_, index) => (
            <span
              key={index}
              aria-hidden={index > 0}
              className="whitespace-nowrap px-5 text-xs font-semibold text-white sm:text-sm"
            >
              {settings.theme_text}
            </span>
          ))}
        </div>
      </div>

      {loadError && (
        <span className="sr-only" role="status">
          {loadError}
        </span>
      )}
    </div>
  );
}

export function ChurchThemeFooter() {
  const { settings } = useChurchTheme();

  return (
    <p className="max-w-2xl text-sm leading-6 text-slate-400 md:text-right">
      THEME {settings.theme_year}: {settings.theme_text}
    </p>
  );
}

export function ChurchHeroHeadline() {
  const { settings } = useChurchTheme();

  return (
    <h1 className="hero-heading-reveal mx-auto block w-full max-w-3xl font-serif text-lg font-semibold leading-relaxed tracking-normal text-white/95 sm:text-2xl sm:tracking-wide md:text-3xl lg:mx-0 lg:text-3xl xl:text-4xl">
      {settings.hero_headline}
    </h1>
  );
}
