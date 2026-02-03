import type { Tenant, Profile, Post, Verein, Veranstaltung, Category } from '@/lib/supabase/types'

export const mockTenants: Tenant[] = [
  {
    id: '1',
    name: 'Musterdorf',
    slug: 'musterdorf',
    logo_url: null,
    primary_color: '#3b82f6',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Beispielhausen',
    slug: 'beispielhausen',
    logo_url: null,
    primary_color: '#10b981',
    created_at: new Date().toISOString(),
  },
]

export const mockProfiles: Profile[] = [
  {
    id: 'user-1',
    full_name: 'Max Mustermann',
    role: 'admin',
    tenant_id: '1',
    created_at: new Date().toISOString(),
  },
]

export const mockCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Allgemein',
    slug: 'allgemein',
    tenant_id: '1',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-2',
    name: 'Veranstaltungen',
    slug: 'veranstaltungen',
    tenant_id: '1',
    created_at: new Date().toISOString(),
  },
]

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    title: 'Willkommen auf unserer neuen Gemeindezeitung',
    slug: 'willkommen-gemeindezeitung',
    content: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Wir freuen uns, Ihnen unsere neue digitale Gemeindezeitung präsentieren zu dürfen. Hier finden Sie alle wichtigen Neuigkeiten aus unserem Dorf.' },
          ],
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Bleiben Sie informiert über lokale Ereignisse, Vereinsaktivitäten und wichtige Ankündigungen.' },
          ],
        },
      ],
    },
    excerpt: 'Wir freuen uns, Ihnen unsere neue digitale Gemeindezeitung präsentieren zu dürfen.',
    cover_image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800',
    is_published: true,
    published_at: new Date().toISOString(),
    author_id: 'user-1',
    category_id: 'cat-1',
    tenant_id: '1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'post-2',
    title: 'Neuer Spielplatz eröffnet',
    slug: 'neuer-spielplatz-eroeffnet',
    content: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Am vergangenen Wochenende wurde unser neuer Spielplatz feierlich eröffnet. Bürgermeister Schmidt durchschnitt das Band.' },
          ],
        },
      ],
    },
    excerpt: 'Am vergangenen Wochenende wurde unser neuer Spielplatz feierlich eröffnet.',
    cover_image: 'https://images.unsplash.com/photo-1564429238980-c7e8f9a914a0?w=800',
    is_published: true,
    published_at: new Date(Date.now() - 86400000).toISOString(),
    author_id: 'user-1',
    category_id: 'cat-1',
    tenant_id: '1',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
]

export const mockVereine: Verein[] = [
  {
    id: 'verein-1',
    name: 'FC Musterdorf',
    slug: 'fc-musterdorf',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Der FC Musterdorf wurde 1920 gegründet und ist der größte Sportverein unserer Gemeinde. Wir bieten Fußball für alle Altersklassen.' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'info@fc-musterdorf.de',
    contact_phone: '+49 123 456789',
    website: 'https://fc-musterdorf.de',
    address: 'Sportplatzweg 1, 12345 Musterdorf',
    tenant_id: '1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'verein-2',
    name: 'Musikverein Harmonie',
    slug: 'musikverein-harmonie',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Seit über 100 Jahren pflegen wir die Blasmusiktradition in Musterdorf. Neue Mitglieder sind herzlich willkommen!' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'musik@harmonie-musterdorf.de',
    contact_phone: null,
    website: null,
    address: 'Hauptstraße 15, 12345 Musterdorf',
    tenant_id: '1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'verein-3',
    name: 'Freiwillige Feuerwehr',
    slug: 'freiwillige-feuerwehr',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Die Freiwillige Feuerwehr Musterdorf - immer für Sie da. 24 Stunden, 7 Tage die Woche.' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'feuerwehr@musterdorf.de',
    contact_phone: '+49 123 112',
    website: null,
    address: 'Feuerwehrstraße 1, 12345 Musterdorf',
    tenant_id: '1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const mockVeranstaltungen: Veranstaltung[] = [
  {
    id: 'event-1',
    title: 'Dorffest 2026',
    slug: 'dorffest-2026',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Unser jährliches Dorffest mit Live-Musik, Essen und Trinken, und Aktivitäten für die ganze Familie!' },
          ],
        },
      ],
    },
    cover_image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800',
    location: 'Marktplatz Musterdorf',
    start_date: new Date(Date.now() + 7 * 86400000).toISOString(),
    end_date: new Date(Date.now() + 7 * 86400000 + 8 * 3600000).toISOString(),
    verein_id: null,
    is_published: true,
    tenant_id: '1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'event-2',
    title: 'Fußballturnier Jugend',
    slug: 'fussballturnier-jugend',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Jugendturnier des FC Musterdorf. Teams aus der ganzen Region sind eingeladen!' },
          ],
        },
      ],
    },
    cover_image: null,
    location: 'Sportplatz FC Musterdorf',
    start_date: new Date(Date.now() + 14 * 86400000).toISOString(),
    end_date: new Date(Date.now() + 14 * 86400000 + 6 * 3600000).toISOString(),
    verein_id: 'verein-1',
    is_published: true,
    tenant_id: '1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'event-3',
    title: 'Frühlingskonzert',
    slug: 'fruehlingskonzert',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Der Musikverein Harmonie lädt zum traditionellen Frühlingskonzert ein. Eintritt frei!' },
          ],
        },
      ],
    },
    cover_image: null,
    location: 'Gemeindehalle Musterdorf',
    start_date: new Date(Date.now() + 21 * 86400000).toISOString(),
    end_date: null,
    verein_id: 'verein-2',
    is_published: true,
    tenant_id: '1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const mockUser = {
  id: 'user-1',
  email: 'demo@example.com',
}
