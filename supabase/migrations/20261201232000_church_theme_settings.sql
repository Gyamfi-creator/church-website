CREATE TABLE public.church_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  theme_year integer NOT NULL DEFAULT 2026
    CHECK (theme_year BETWEEN 2000 AND 9999),
  theme_text text NOT NULL DEFAULT
    'The Church Unleashed to Transform Society Through the Gospel and the Power of the Holy Spirit.'
    CHECK (char_length(btrim(theme_text)) BETWEEN 1 AND 300),
  hero_headline text NOT NULL DEFAULT
    'Empowered by the Holy Spirit and grounded in the Gospel, we are called to raise disciples, transform lives, and shine the light of Jesus Christ in every sphere of society.'
    CHECK (char_length(btrim(hero_headline)) BETWEEN 1 AND 300)
);

INSERT INTO public.church_settings (
  id,
  theme_year,
  theme_text,
  hero_headline
)
VALUES (
  1,
  2026,
  'The Church Unleashed to Transform Society Through the Gospel and the Power of the Holy Spirit.',
  'Empowered by the Holy Spirit and grounded in the Gospel, we are called to raise disciples, transform lives, and shine the light of Jesus Christ in every sphere of society.'
);

ALTER TABLE public.church_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.church_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.church_settings TO anon, authenticated;
GRANT UPDATE (theme_year, theme_text, hero_headline)
  ON TABLE public.church_settings
  TO authenticated;

CREATE POLICY church_settings_public_read
  ON public.church_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY church_settings_pastor_admin_update
  ON public.church_settings
  FOR UPDATE
  TO authenticated
  USING (public.can_manage_prayer_requests())
  WITH CHECK (public.can_manage_prayer_requests());
