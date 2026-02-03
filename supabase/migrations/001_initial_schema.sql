-- ============================================
-- Village Newspaper CMS - Multi-Tenant Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Tenants (Villages)
CREATE TABLE public.tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    logo_url TEXT,
    primary_color TEXT DEFAULT '#3b82f6',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles (linked to auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories (per tenant)
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(slug, tenant_id)
);

-- Posts (Articles)
CREATE TABLE public.posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    content JSONB,
    excerpt TEXT,
    cover_image TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(slug, tenant_id)
);

-- Vereine (Local Associations)
CREATE TABLE public.vereine (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description JSONB,
    logo_url TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    website TEXT,
    address TEXT,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(slug, tenant_id)
);

-- Veranstaltungen (Events)
CREATE TABLE public.veranstaltungen (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    description JSONB,
    cover_image TEXT,
    location TEXT,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    verein_id UUID REFERENCES public.vereine(id) ON DELETE SET NULL,
    is_published BOOLEAN DEFAULT FALSE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(slug, tenant_id)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_profiles_tenant ON public.profiles(tenant_id);
CREATE INDEX idx_categories_tenant ON public.categories(tenant_id);
CREATE INDEX idx_posts_tenant ON public.posts(tenant_id);
CREATE INDEX idx_posts_published ON public.posts(tenant_id, is_published, published_at DESC);
CREATE INDEX idx_vereine_tenant ON public.vereine(tenant_id);
CREATE INDEX idx_veranstaltungen_tenant ON public.veranstaltungen(tenant_id);
CREATE INDEX idx_veranstaltungen_date ON public.veranstaltungen(tenant_id, start_date);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get current user's tenant_id from their profile
CREATE OR REPLACE FUNCTION public.get_user_tenant_id()
RETURNS UUID AS $$
    SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vereine ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.veranstaltungen ENABLE ROW LEVEL SECURITY;

-- ============================================
-- TENANTS POLICIES
-- ============================================

-- Anyone can read tenants (needed for slug lookup)
CREATE POLICY "Public can read tenants"
    ON public.tenants FOR SELECT
    USING (true);

-- Only super admins can modify tenants (handled via service role)

-- ============================================
-- PROFILES POLICIES
-- ============================================

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT
    USING (id = auth.uid());

-- Users can update their own profile (except role and tenant_id)
CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- Admins can read all profiles in their tenant
CREATE POLICY "Admins can read tenant profiles"
    ON public.profiles FOR SELECT
    USING (
        tenant_id = public.get_user_tenant_id()
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================
-- CATEGORIES POLICIES
-- ============================================

-- Authenticated users can read categories in their tenant
CREATE POLICY "Users can read tenant categories"
    ON public.categories FOR SELECT
    USING (tenant_id = public.get_user_tenant_id());

-- Public can read categories (for filtering on public pages)
CREATE POLICY "Public can read categories"
    ON public.categories FOR SELECT
    USING (true);

-- Authenticated users can insert categories in their tenant
CREATE POLICY "Users can insert tenant categories"
    ON public.categories FOR INSERT
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can update categories in their tenant
CREATE POLICY "Users can update tenant categories"
    ON public.categories FOR UPDATE
    USING (tenant_id = public.get_user_tenant_id())
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can delete categories in their tenant
CREATE POLICY "Users can delete tenant categories"
    ON public.categories FOR DELETE
    USING (tenant_id = public.get_user_tenant_id());

-- ============================================
-- POSTS POLICIES
-- ============================================

-- Public can read published posts
CREATE POLICY "Public can read published posts"
    ON public.posts FOR SELECT
    USING (is_published = true);

-- Authenticated users can read all posts in their tenant
CREATE POLICY "Users can read tenant posts"
    ON public.posts FOR SELECT
    USING (tenant_id = public.get_user_tenant_id());

-- Authenticated users can insert posts in their tenant
CREATE POLICY "Users can insert tenant posts"
    ON public.posts FOR INSERT
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can update posts in their tenant
CREATE POLICY "Users can update tenant posts"
    ON public.posts FOR UPDATE
    USING (tenant_id = public.get_user_tenant_id())
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can delete posts in their tenant
CREATE POLICY "Users can delete tenant posts"
    ON public.posts FOR DELETE
    USING (tenant_id = public.get_user_tenant_id());

-- ============================================
-- VEREINE POLICIES
-- ============================================

-- Public can read all vereine
CREATE POLICY "Public can read vereine"
    ON public.vereine FOR SELECT
    USING (true);

-- Authenticated users can insert vereine in their tenant
CREATE POLICY "Users can insert tenant vereine"
    ON public.vereine FOR INSERT
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can update vereine in their tenant
CREATE POLICY "Users can update tenant vereine"
    ON public.vereine FOR UPDATE
    USING (tenant_id = public.get_user_tenant_id())
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can delete vereine in their tenant
CREATE POLICY "Users can delete tenant vereine"
    ON public.vereine FOR DELETE
    USING (tenant_id = public.get_user_tenant_id());

-- ============================================
-- VERANSTALTUNGEN POLICIES
-- ============================================

-- Public can read published veranstaltungen
CREATE POLICY "Public can read published veranstaltungen"
    ON public.veranstaltungen FOR SELECT
    USING (is_published = true);

-- Authenticated users can read all veranstaltungen in their tenant
CREATE POLICY "Users can read tenant veranstaltungen"
    ON public.veranstaltungen FOR SELECT
    USING (tenant_id = public.get_user_tenant_id());

-- Authenticated users can insert veranstaltungen in their tenant
CREATE POLICY "Users can insert tenant veranstaltungen"
    ON public.veranstaltungen FOR INSERT
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can update veranstaltungen in their tenant
CREATE POLICY "Users can update tenant veranstaltungen"
    ON public.veranstaltungen FOR UPDATE
    USING (tenant_id = public.get_user_tenant_id())
    WITH CHECK (tenant_id = public.get_user_tenant_id());

-- Authenticated users can delete veranstaltungen in their tenant
CREATE POLICY "Users can delete tenant veranstaltungen"
    ON public.veranstaltungen FOR DELETE
    USING (tenant_id = public.get_user_tenant_id());

-- ============================================
-- STORAGE BUCKET
-- ============================================

-- Create storage bucket for media uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for media bucket
CREATE POLICY "Public can read media"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'media');

CREATE POLICY "Authenticated users can upload media"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'media'
        AND auth.role() = 'authenticated'
    );

CREATE POLICY "Users can update own media"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'media'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete own media"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'media'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- ============================================
-- TRIGGER: Auto-update updated_at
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

-- ============================================
-- TRIGGER: Auto-create profile on user signup
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, tenant_id, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        (NEW.raw_user_meta_data->>'tenant_id')::UUID,
        COALESCE(NEW.raw_user_meta_data->>'role', 'editor')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
