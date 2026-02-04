-- Add social media columns to vereine table
ALTER TABLE public.vereine ADD COLUMN IF NOT EXISTS facebook TEXT;
ALTER TABLE public.vereine ADD COLUMN IF NOT EXISTS instagram TEXT;
ALTER TABLE public.vereine ADD COLUMN IF NOT EXISTS youtube TEXT;
ALTER TABLE public.vereine ADD COLUMN IF NOT EXISTS tiktok TEXT;
ALTER TABLE public.vereine ADD COLUMN IF NOT EXISTS whatsapp TEXT;
