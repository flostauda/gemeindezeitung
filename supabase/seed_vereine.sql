-- Seed data for Vereine in Sexten
-- Run this in Supabase SQL Editor after running migration 004_vereine_social.sql

INSERT INTO public.vereine (name, slug) VALUES
  ('Amateurfußballclub Sexten', 'amateurfussballclub-sexten'),
  ('Amateursportclub Drei Zinnen Raiffeisen', 'amateursportclub-drei-zinnen-raiffeisen'),
  ('Amateursportverein Cumulus Club Sexten', 'amateursportverein-cumulus-club-sexten'),
  ('Bauernjugend Sexten', 'bauernjugend-sexten'),
  ('Bellum Aquilarum ONLUS', 'bellum-aquilarum-onlus'),
  ('Bergrettungsdienst Sexten', 'bergrettungsdienst-sexten'),
  ('Bildungsausschuss Sexten', 'bildungsausschuss-sexten'),
  ('FC Sexten', 'fc-sexten'),
  ('Freiwillige Feuerwehr Moos/Sexten', 'freiwillige-feuerwehr-moos-sexten'),
  ('Freiwillige Feuerwehr St. Veit/Sexten', 'freiwillige-feuerwehr-st-veit-sexten'),
  ('Heimatpflegeverein Sexten', 'heimatpflegeverein-sexten'),
  ('Jugenddienst Hochpustertal', 'jugenddienst-hochpustertal'),
  ('KFS Sexten', 'kfs-sexten'),
  ('Kirtamichlverein', 'kirtamichlverein'),
  ('Krippenverein Sexten', 'krippenverein-sexten'),
  ('Musikkapelle Sexten', 'musikkapelle-sexten')
ON CONFLICT (slug) DO NOTHING;
