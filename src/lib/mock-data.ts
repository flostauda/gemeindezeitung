import type { Profile, Post, Verein, Veranstaltung, Category } from '@/lib/supabase/types'

export const mockProfiles: Profile[] = [
  {
    id: 'user-1',
    full_name: 'Maria Hofer',
    role: 'admin',
    created_at: new Date().toISOString(),
  },
]

export const mockCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Gemeinde',
    slug: 'gemeinde',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-2',
    name: 'Kultur',
    slug: 'kultur',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cat-3',
    name: 'Sport',
    slug: 'sport',
    created_at: new Date().toISOString(),
  },
]

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    title: 'Willkommen zur neuen Sextner Gemeindezeitung',
    slug: 'willkommen-sextner-gemeindezeitung',
    content: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Liebe Sextnerinnen und Sextner, wir freuen uns, Ihnen unsere neue digitale Gemeindezeitung präsentieren zu dürfen. Ab sofort finden Sie hier alle wichtigen Neuigkeiten aus unserer Gemeinde.' },
          ],
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Von Gemeinderatsbeschlüssen über Vereinsaktivitäten bis hin zu kulturellen Veranstaltungen – bleiben Sie informiert über alles, was in Sexten passiert.' },
          ],
        },
      ],
    },
    excerpt: 'Liebe Sextnerinnen und Sextner, wir freuen uns, Ihnen unsere neue digitale Gemeindezeitung präsentieren zu dürfen.',
    cover_image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
    is_published: true,
    published_at: new Date().toISOString(),
    author_id: 'user-1',
    category_id: 'cat-1',
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'post-2',
    title: 'Neue Wanderwege im Naturpark Drei Zinnen eröffnet',
    slug: 'neue-wanderwege-drei-zinnen',
    content: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Der Naturpark Drei Zinnen hat zwei neue familienfreundliche Wanderwege eröffnet. Die Routen bieten atemberaubende Ausblicke auf die Sextner Dolomiten.' },
          ],
        },
      ],
    },
    excerpt: 'Der Naturpark Drei Zinnen hat zwei neue familienfreundliche Wanderwege eröffnet.',
    cover_image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
    is_published: true,
    published_at: new Date(Date.now() - 86400000).toISOString(),
    author_id: 'user-1',
    category_id: 'cat-1',
        created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'post-3',
    title: 'Musikkapelle Sexten gewinnt Landeswettbewerb',
    slug: 'musikkapelle-landeswettbewerb',
    content: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Großer Erfolg für unsere Musikkapelle: Beim Landeswettbewerb in Bozen erreichte sie den ersten Platz in ihrer Kategorie.' },
          ],
        },
      ],
    },
    excerpt: 'Großer Erfolg für unsere Musikkapelle beim Landeswettbewerb in Bozen.',
    cover_image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=1200',
    is_published: true,
    published_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    author_id: 'user-1',
    category_id: 'cat-2',
        created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'post-4',
    title: 'Gemeinderatssitzung: Beschlüsse zur Ortsgestaltung',
    slug: 'gemeinderatssitzung-ortsgestaltung',
    content: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'In der letzten Gemeinderatssitzung wurden wichtige Beschlüsse zur Neugestaltung des Dorfzentrums gefasst.' },
          ],
        },
      ],
    },
    excerpt: 'Wichtige Beschlüsse zur Neugestaltung des Dorfzentrums wurden gefasst.',
    cover_image: null,
    is_published: true,
    published_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    author_id: 'user-1',
    category_id: 'cat-1',
        created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
]

export const mockVereine: Verein[] = [
  {
    id: 'verein-1',
    name: 'ASV Sexten',
    slug: 'asv-sexten',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Der Amateursportverein Sexten bietet vielfältige Sportmöglichkeiten für Jung und Alt. Von Fußball über Volleyball bis hin zum Skifahren – bei uns ist für jeden etwas dabei.' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'info@asv-sexten.it',
    contact_phone: '+39 0474 710310',
    website: 'https://asv-sexten.it',
    address: 'Sportzone 1, 39030 Sexten',
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'verein-2',
    name: 'Musikkapelle Sexten',
    slug: 'musikkapelle-sexten',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Die Musikkapelle Sexten wurde 1823 gegründet und pflegt seit 200 Jahren die Blasmusiktradition in unserem Dorf. Mit über 60 aktiven Mitgliedern sind wir einer der größten Vereine der Gemeinde.' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'musikkapelle@sexten.it',
    contact_phone: '+39 0474 710320',
    website: null,
    address: 'Dorfstraße 12, 39030 Sexten',
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'verein-3',
    name: 'Freiwillige Feuerwehr Sexten',
    slug: 'feuerwehr-sexten',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Die Freiwillige Feuerwehr Sexten – seit 1890 im Dienst der Gemeinschaft. Wir sind rund um die Uhr für Ihre Sicherheit da.' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'feuerwehr@sexten.it',
    contact_phone: '+39 0474 710112',
    website: null,
    address: 'Feuerwehrplatz 1, 39030 Sexten',
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'verein-4',
    name: 'Schützenkompanie Sexten',
    slug: 'schuetzen-sexten',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Die Schützenkompanie Sexten bewahrt das Tiroler Brauchtum und vertritt die Gemeinde bei traditionellen Anlässen.' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'schuetzen@sexten.it',
    contact_phone: null,
    website: null,
    address: 'Dorfstraße 8, 39030 Sexten',
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'verein-5',
    name: 'Tourismusverein Sexten',
    slug: 'tourismusverein-sexten',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Der Tourismusverein Sexten fördert den nachhaltigen Tourismus in unserer Region und organisiert zahlreiche Veranstaltungen für Gäste und Einheimische.' },
          ],
        },
      ],
    },
    logo_url: null,
    contact_email: 'info@sexten.it',
    contact_phone: '+39 0474 710310',
    website: 'https://sexten.it',
    address: 'Dolomitenstraße 45, 39030 Sexten',
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const mockVeranstaltungen: Veranstaltung[] = [
  {
    id: 'event-1',
    title: 'Sextner Almfest',
    slug: 'sextner-almfest',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Das traditionelle Sextner Almfest auf der Rotwandwiese mit Volksmusik, Südtiroler Spezialitäten und Programm für die ganze Familie. Ein Höhepunkt des Sommers!' },
          ],
        },
      ],
    },
    cover_image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200',
    location: 'Rotwandwiese, Sexten',
    start_date: new Date(Date.now() + 7 * 86400000).toISOString(),
    end_date: new Date(Date.now() + 7 * 86400000 + 8 * 3600000).toISOString(),
    verein_id: 'verein-5',
    is_published: true,
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'event-2',
    title: 'Platzkonzert der Musikkapelle',
    slug: 'platzkonzert-musikkapelle',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Die Musikkapelle Sexten lädt zum traditionellen Platzkonzert am Dorfplatz ein. Bei schlechtem Wetter findet das Konzert im Vereinshaus statt.' },
          ],
        },
      ],
    },
    cover_image: null,
    location: 'Dorfplatz Sexten',
    start_date: new Date(Date.now() + 3 * 86400000).toISOString(),
    end_date: new Date(Date.now() + 3 * 86400000 + 2 * 3600000).toISOString(),
    verein_id: 'verein-2',
    is_published: true,
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'event-3',
    title: 'Bergmesse am Helm',
    slug: 'bergmesse-helm',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Traditionelle Bergmesse auf dem Helm mit anschließendem Frühschoppen. Die Schützenkompanie und Musikkapelle gestalten die Feier.' },
          ],
        },
      ],
    },
    cover_image: 'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1200',
    location: 'Helm Gipfel, 2434m',
    start_date: new Date(Date.now() + 14 * 86400000).toISOString(),
    end_date: null,
    verein_id: 'verein-4',
    is_published: true,
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'event-4',
    title: 'Fußballturnier Jugend',
    slug: 'fussballturnier-jugend',
    description: {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Jugendturnier des ASV Sexten. Mannschaften aus dem gesamten Pustertal sind eingeladen!' },
          ],
        },
      ],
    },
    cover_image: null,
    location: 'Sportzone Sexten',
    start_date: new Date(Date.now() + 21 * 86400000).toISOString(),
    end_date: new Date(Date.now() + 21 * 86400000 + 6 * 3600000).toISOString(),
    verein_id: 'verein-1',
    is_published: true,
        created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export const mockUser = {
  id: 'user-1',
  email: 'demo@example.com',
}
