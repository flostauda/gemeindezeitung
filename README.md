# Gemeindezeitung - Village Newspaper CMS

A multi-tenant CMS for village newspapers built with Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, and Supabase.

## Features

- **Multi-Tenant Architecture**: Each village has isolated data via Row Level Security
- **Public Frontend**: Citizens can read articles, view events, and discover local associations
- **Admin Dashboard**: Editors can manage articles, Vereine, and Veranstaltungen
- **Rich Text Editor**: Tiptap-based editor for content creation

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Database**: Supabase (PostgreSQL with RLS)
- **Editor**: Tiptap

## Getting Started

### 1. Set up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the migration file in `supabase/migrations/001_initial_schema.sql`
3. Copy your project URL and anon key

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Create a Tenant and Admin User

In Supabase SQL Editor:
```sql
-- Create a tenant
INSERT INTO tenants (name, slug, primary_color)
VALUES ('Musterdorf', 'musterdorf', '#3b82f6');

-- Create a user via Supabase Auth Dashboard, then link profile:
-- The profile is auto-created via trigger, but you may need to set role to 'admin'
UPDATE profiles SET role = 'admin' WHERE id = 'user-uuid-here';
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── admin/           # Admin dashboard (protected)
│   ├── auth/            # Login pages
│   ├── v/[village_slug] # Public village pages
│   └── page.tsx         # Landing page
├── components/
│   ├── admin/           # Admin components
│   ├── editor/          # Tiptap editor
│   └── ui/              # shadcn/ui components
└── lib/
    ├── supabase/        # Supabase clients
    ├── tenant.ts        # Tenant utilities
    └── tenant-context.tsx
```

## Routes

### Public
- `/` - Landing page with all villages
- `/v/[slug]` - Village homepage
- `/v/[slug]/artikel` - All articles
- `/v/[slug]/vereine` - All associations
- `/v/[slug]/veranstaltungen` - All events

### Admin (Protected)
- `/admin` - Dashboard
- `/admin/posts` - Manage articles
- `/admin/vereine` - Manage associations
- `/admin/veranstaltungen` - Manage events
- `/admin/settings` - Tenant settings
