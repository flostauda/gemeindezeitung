-- ============================================
-- Add author_name and relations to posts
-- ============================================

-- Add author_name text field (for display, separate from author_id)
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS author_name TEXT;

-- Add foreign key to vereine (article about/by a Verein)
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS verein_id UUID REFERENCES public.vereine(id) ON DELETE SET NULL;

-- Add foreign key to veranstaltungen (article about an event)
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS veranstaltung_id UUID REFERENCES public.veranstaltungen(id) ON DELETE SET NULL;

-- Create indexes for the new foreign keys
CREATE INDEX IF NOT EXISTS idx_posts_verein ON public.posts(verein_id);
CREATE INDEX IF NOT EXISTS idx_posts_veranstaltung ON public.posts(veranstaltung_id);
