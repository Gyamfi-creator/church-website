"use client";

import { useEffect, useState, type FormEvent } from "react";
import ChurchLoader from "../ChurchLoader";
import {
  CHURCH_THEME_SETTINGS_ENABLED,
  DEFAULT_CHURCH_THEME,
} from "../lib/churchTheme";
import { supabase } from "../lib/supabase";

const themeSettingsDisabledMessage =
  "Theme editing is disabled until the church theme settings migration is applied. Then set NEXT_PUBLIC_CHURCH_THEME_SETTINGS_ENABLED=true and restart the app.";

export default function ChurchThemeManager() {
  const [themeYear, setThemeYear] = useState(
    String(DEFAULT_CHURCH_THEME.theme_year)
  );
  const [themeText, setThemeText] = useState(
    DEFAULT_CHURCH_THEME.theme_text
  );
  const [heroHeadline, setHeroHeadline] = useState(
    DEFAULT_CHURCH_THEME.hero_headline
  );
  const [loading, setLoading] = useState(CHURCH_THEME_SETTINGS_ENABLED);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!CHURCH_THEME_SETTINGS_ENABLED) return;

    let active = true;

    async function loadThemeSettings() {
      try {
        const { data, error } = await supabase
          .from("church_settings")
          .select("theme_year, theme_text, hero_headline")
          .eq("id", 1)
          .maybeSingle();

        if (error) {
          console.error("Church theme settings load error:", error);
          if (active) {
            setErrorMessage(
              `Unable to load church theme settings: ${error.message}`
            );
          }
          return;
        }

        if (!data) {
          const missingSettingsError = new Error(
            "The church theme settings row is missing. Review and apply the church theme settings migration."
          );
          console.error("Church theme settings load error:", missingSettingsError);
          if (active) setErrorMessage(missingSettingsError.message);
          return;
        }

        if (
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
          const invalidSettingsError = new Error(
            "The saved church theme settings are invalid."
          );
          console.error("Church theme settings load error:", invalidSettingsError);
          if (active) setErrorMessage(invalidSettingsError.message);
          return;
        }

        if (active) {
          setThemeYear(String(data.theme_year));
          setThemeText(data.theme_text.trim());
          setHeroHeadline(data.hero_headline.trim());
        }
      } catch (error) {
        console.error("Church theme settings load error:", error);
        if (active) {
          setErrorMessage(
            error instanceof Error
              ? `Unable to load church theme settings: ${error.message}`
              : "Unable to load church theme settings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadThemeSettings();

    return () => {
      active = false;
    };
  }, []);

  async function saveThemeSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!CHURCH_THEME_SETTINGS_ENABLED) {
      setErrorMessage(themeSettingsDisabledMessage);
      return;
    }

    const parsedYear = Number(themeYear);
    const normalizedTheme = themeText.trim();
    const normalizedHeadline = heroHeadline.trim();

    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 2000 ||
      parsedYear > 9999
    ) {
      setErrorMessage("Enter a valid theme year between 2000 and 9999.");
      return;
    }

    if (!normalizedTheme || normalizedTheme.length > 300) {
      setErrorMessage("Enter a theme between 1 and 300 characters.");
      return;
    }

    if (!normalizedHeadline || normalizedHeadline.length > 300) {
      setErrorMessage("Enter a homepage headline between 1 and 300 characters.");
      return;
    }

    setSaving(true);

    try {
      const { data, error } = await supabase
        .from("church_settings")
        .update({
          theme_year: parsedYear,
          theme_text: normalizedTheme,
          hero_headline: normalizedHeadline,
        })
        .eq("id", 1)
        .select("theme_year, theme_text, hero_headline")
        .single();

      if (error) {
        console.error("Church theme settings save error:", error);
        setErrorMessage(
          `Unable to save church theme settings: ${error.message}`
        );
        return;
      }

      if (!data) {
        const saveError = new Error(
          "The church theme update returned no settings row."
        );
        console.error("Church theme settings save error:", saveError);
        setErrorMessage(saveError.message);
        return;
      }

      setThemeYear(String(data.theme_year));
      setThemeText(data.theme_text);
      setHeroHeadline(data.hero_headline);
      setSuccessMessage("The homepage theme has been updated.");
    } catch (error) {
      console.error("Church theme settings save error:", error);
      setErrorMessage(
        error instanceof Error
          ? `Unable to save church theme settings: ${error.message}`
          : "Unable to save church theme settings."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl bg-white p-4 shadow sm:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-900">
          Homepage Theme & Content
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Update the theme, year, and main homepage headline.
        </p>
        <p className="mt-3 text-sm font-semibold text-blue-950">
          Homepage label: THEME {themeYear || DEFAULT_CHURCH_THEME.theme_year}
        </p>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mb-4 break-words rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      {successMessage && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {successMessage}
        </p>
      )}

      {!CHURCH_THEME_SETTINGS_ENABLED ? (
        <p
          role="status"
          className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900"
        >
          Theme editing is disabled until the church theme settings migration
          is applied. Set this environment variable and restart the app:
          <code className="mt-2 block max-w-full break-all rounded-md bg-blue-100 px-2 py-1 text-xs text-blue-950">
            NEXT_PUBLIC_CHURCH_THEME_SETTINGS_ENABLED=true
          </code>
        </p>
      ) : loading ? (
        <ChurchLoader label="Loading theme settings..." />
      ) : (
        <form onSubmit={saveThemeSettings} className="space-y-5">
          <div className="max-w-xs">
            <label
              htmlFor="church-theme-year"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Theme year
            </label>
            <input
              id="church-theme-year"
              type="number"
              min={2000}
              max={9999}
              step={1}
              required
              value={themeYear}
              onChange={(event) => setThemeYear(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label
              htmlFor="church-theme-text"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Theme text
            </label>
            <textarea
              id="church-theme-text"
              rows={3}
              maxLength={300}
              required
              value={themeText}
              onChange={(event) => setThemeText(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-700"
            />
            <p className="mt-1 text-xs text-gray-500">
              {themeText.length}/300 characters. The change appears in the
              homepage banner and footer.
            </p>
          </div>

          <div>
            <label
              htmlFor="church-hero-headline"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Homepage hero headline
            </label>
            <textarea
              id="church-hero-headline"
              rows={4}
              maxLength={300}
              required
              value={heroHeadline}
              onChange={(event) => setHeroHeadline(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-700"
            />
            <p className="mt-1 text-xs text-gray-500">
              {heroHeadline.length}/300 characters. This replaces the large
              headline in the homepage hero.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || saving}
            className="rounded-lg bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </form>
      )}
    </section>
  );
}
