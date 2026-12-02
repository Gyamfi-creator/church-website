export type ChurchThemeSettings = {
  theme_year: number;
  theme_text: string;
  hero_headline: string;
};

export const DEFAULT_CHURCH_THEME: ChurchThemeSettings = {
  theme_year: 2026,
  theme_text:
    "The Church Unleashed to Transform Society Through the Gospel and the Power of the Holy Spirit.",
  hero_headline:
    "Empowered by the Holy Spirit and grounded in the Gospel, we are called to raise disciples, transform lives, and shine the light of Jesus Christ in every sphere of society.",
};

export const CHURCH_THEME_SETTINGS_ENABLED =
  process.env.NEXT_PUBLIC_CHURCH_THEME_SETTINGS_ENABLED === "true";
