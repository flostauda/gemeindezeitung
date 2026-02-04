-- ============================================
-- Sexten Gemeindezeitung - Single-Tenant Schema
-- ============================================
-- This migration simplifies the schema by removing multi-tenant complexity

-- ============================================
-- DROP OLD TABLES (if migrating from multi-tenant)
-- ============================================

-- Drop old triggers first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS posts_updated_at ON public.posts;
DROP TRIGGER IF EXISTS vereine_updated_at ON public.vereine;
DROP TRIGGER IF EXISTS veranstaltungen_updated_at ON public.veranstaltungen;

-- Drop old functions
DROP FUNCTION IF EXISTS public.get_user_tenant_id();
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS public.handle_updated_at();

-- Drop old tables (order matters due to foreign keys)
DROP TABLE IF EXISTS public.veranstaltungen CASCADE;
DROP TABLE IF EXISTS public.vereine CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.tenants CASCADE;

-- ============================================
-- NEW SIMPLIFIED TABLES
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (linked to auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Posts (Articles)
CREATE TABLE public.posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    content JSONB,
    excerpt TEXT,
    cover_image TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vereine (Local Associations)
CREATE TABLE public.vereine (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description JSONB,
    logo_url TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    website TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Veranstaltungen (Events)
CREATE TABLE public.veranstaltungen (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description JSONB,
    cover_image TEXT,
    location TEXT,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    verein_id UUID REFERENCES public.vereine(id) ON DELETE SET NULL,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_posts_published ON public.posts(is_published, published_at DESC);
CREATE INDEX idx_posts_slug ON public.posts(slug);
CREATE INDEX idx_vereine_slug ON public.vereine(slug);
CREATE INDEX idx_veranstaltungen_date ON public.veranstaltungen(start_date);
CREATE INDEX idx_veranstaltungen_slug ON public.veranstaltungen(slug);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vereine ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.veranstaltungen ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES POLICIES
-- ============================================

CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT
    USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (id = auth.uid());

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles"
    ON public.profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================
-- CATEGORIES POLICIES
-- ============================================

CREATE POLICY "Public can read categories"
    ON public.categories FOR SELECT
    USING (true);

CREATE POLICY "Authenticated can manage categories"
    ON public.categories FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- ============================================
-- POSTS POLICIES
-- ============================================

CREATE POLICY "Public can read published posts"
    ON public.posts FOR SELECT
    USING (is_published = true);

CREATE POLICY "Authenticated can read all posts"
    ON public.posts FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can manage posts"
    ON public.posts FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- ============================================
-- VEREINE POLICIES
-- ============================================

CREATE POLICY "Public can read vereine"
    ON public.vereine FOR SELECT
    USING (true);

CREATE POLICY "Authenticated can manage vereine"
    ON public.vereine FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- ============================================
-- VERANSTALTUNGEN POLICIES
-- ============================================

CREATE POLICY "Public can read published veranstaltungen"
    ON public.veranstaltungen FOR SELECT
    USING (is_published = true);

CREATE POLICY "Authenticated can read all veranstaltungen"
    ON public.veranstaltungen FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can manage veranstaltungen"
    ON public.veranstaltungen FOR ALL
    USING (auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'authenticated');

-- ============================================
-- STORAGE BUCKET
-- ============================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Public can read media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own media" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own media" ON storage.objects;

CREATE POLICY "Public can read media"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'media');

CREATE POLICY "Authenticated can upload media"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'media' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated can update media"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'media' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated can delete media"
    ON storage.objects FOR DELETE
    USING (bucket_id = 'media' AND auth.role() = 'authenticated');

-- ============================================
-- TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER posts_updated_at
    BEFORE UPDATE ON public.posts
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER vereine_updated_at
    BEFORE UPDATE ON public.vereine
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER veranstaltungen_updated_at
    BEFORE UPDATE ON public.veranstaltungen
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        COALESCE(NEW.raw_user_meta_data->>'role', 'editor')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- DEFAULT CATEGORIES
-- ============================================

INSERT INTO public.categories (name, slug) VALUES
    ('Gemeinde', 'gemeinde'),
    ('Kultur', 'kultur'),
    ('Sport', 'sport'),
    ('Vereine', 'vereine')
ON CONFLICT (slug) DO NOTHING;
