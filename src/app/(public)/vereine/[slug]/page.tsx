import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Phone, Globe, MapPin, FileText, Calendar, Facebook, Instagram, Youtube, MessageCircle } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import type { Post, Veranstaltung } from '@/lib/supabase/types'
import { siteConfig } from '@/lib/config'

interface VereinDetailProps {
  params: Promise<{ slug: string }>
}

function renderTiptapContent(content: unknown): React.ReactNode {
  if (!content || typeof content !== 'object') return null
  
  const doc = content as { type?: string; content?: unknown[] }
  if (doc.type !== 'doc' || !Array.isArray(doc.content)) return null

  return doc.content.map((node, index) => {
    const n = node as { type?: string; content?: unknown[] }
    
    const renderInline = (children: unknown[] | undefined) => {
      if (!children) return null
      return children.map((child, i) => {
        const c = child as { type?: string; text?: string; marks?: { type: string }[] }
        if (c.type === 'text') {
          let text: React.ReactNode = c.text
          if (c.marks) {
            c.marks.forEach((mark) => {
              if (mark.type === 'bold') text = <strong key={i}>{text}</strong>
              if (mark.type === 'italic') text = <em key={i}>{text}</em>
            })
          }
          return <span key={i}>{text}</span>
        }
        return null
      })
    }

    if (n.type === 'paragraph') {
      return <p key={index} className="mb-4 text-gray-600">{renderInline(n.content)}</p>
    }
    return null
  })
}

export default async function VereinDetailPage({ params }: VereinDetailProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: verein } = await supabase
    .from('vereine')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!verein) {
    notFound()
  }

  // Fetch linked articles
  const { data: linkedArticles } = await supabase
    .from('posts')
    .select('id, title, slug, published_at, author_name')
    .eq('verein_id', verein.id)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(5)

  // Fetch upcoming events by this Verein
  const { data: upcomingEvents } = await supabase
    .from('veranstaltungen')
    .select('id, title, slug, start_date, location')
    .eq('verein_id', verein.id)
    .eq('is_published', true)
    .gte('start_date', new Date().toISOString())
    .order('start_date', { ascending: true })
    .limit(3)

  return (
    <div className="py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/vereine"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Alle Vereine
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              {verein.logo_url ? (
                <img
                  src={verein.logo_url}
                  alt={verein.name}
                  className="h-16 w-16 rounded object-cover"
                />
              ) : (
                <div
                  className="h-16 w-16 rounded flex items-center justify-center text-white text-2xl font-bold"
                  style={{ backgroundColor: siteConfig.primaryColor }}
                >
                  {verein.name.charAt(0)}
                </div>
              )}
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">{verein.name}</h1>
            </div>

            {/* Description */}
            {verein.description && (
              <div className="prose-article mb-8">
                {renderTiptapContent(verein.description)}
              </div>
            )}

            {/* Linked Articles */}
            {linkedArticles && linkedArticles.length > 0 && (
              <div className="pt-6 border-t border-gray-200">
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Artikel
                </h2>
                <div className="space-y-2">
                  {(linkedArticles as Post[]).map((article) => (
                    <Link
                      key={article.id}
                      href={`/artikel/${article.slug}`}
                      className="flex items-center justify-between p-3 rounded bg-gray-50 hover:bg-gray-100 transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 group-hover:text-gray-600 truncate">
                          {article.title}
                        </p>
                        {article.author_name && (
                          <p className="text-xs text-gray-500">von {article.author_name}</p>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 ml-4 flex-shrink-0">
                        {article.published_at && format(new Date(article.published_at), 'dd.MM.yyyy', { locale: de })}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Contact Card */}
              {(verein.contact_email || verein.contact_phone || verein.website || verein.address) && (
                <div className="bg-gray-50 rounded-lg p-5">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Kontakt</h3>
                  <div className="space-y-3 text-sm">
                    {verein.contact_email && (
                      <a
                        href={`mailto:${verein.contact_email}`}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                      >
                        <Mail className="h-4 w-4 text-gray-400" />
                        {verein.contact_email}
                      </a>
                    )}
                    {verein.contact_phone && (
                      <a
                        href={`tel:${verein.contact_phone}`}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                      >
                        <Phone className="h-4 w-4 text-gray-400" />
                        {verein.contact_phone}
                      </a>
                    )}
                    {verein.website && (
                      <a
                        href={verein.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                      >
                        <Globe className="h-4 w-4 text-gray-400" />
                        Website
                      </a>
                    )}
                    {verein.address && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        {verein.address}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Social Media */}
              {(verein.facebook || verein.instagram || verein.youtube || verein.tiktok || verein.whatsapp) && (
                <div className="bg-gray-50 rounded-lg p-5">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Social Media</h3>
                  <div className="flex flex-wrap gap-2">
                    {verein.facebook && (
                      <a
                        href={verein.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                        title="Facebook"
                      >
                        <Facebook className="h-5 w-5" />
                      </a>
                    )}
                    {verein.instagram && (
                      <a
                        href={verein.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white hover:opacity-90 transition-opacity"
                        title="Instagram"
                      >
                        <Instagram className="h-5 w-5" />
                      </a>
                    )}
                    {verein.youtube && (
                      <a
                        href={verein.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-10 h-10 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors"
                        title="YouTube"
                      >
                        <Youtube className="h-5 w-5" />
                      </a>
                    )}
                    {verein.tiktok && (
                      <a
                        href={verein.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-800 transition-colors"
                        title="TikTok"
                      >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                        </svg>
                      </a>
                    )}
                    {verein.whatsapp && (
                      <a
                        href={`https://wa.me/${verein.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500 text-white hover:bg-green-600 transition-colors"
                        title="WhatsApp"
                      >
                        <MessageCircle className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Upcoming Events */}
              {upcomingEvents && upcomingEvents.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-5">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Kommende Events
                  </h3>
                  <div className="space-y-3">
                    {(upcomingEvents as Veranstaltung[]).map((event) => (
                      <Link
                        key={event.id}
                        href={`/veranstaltungen/${event.slug}`}
                        className="block p-2 rounded bg-white hover:bg-gray-100 transition-colors group"
                      >
                        <p className="font-medium text-sm text-gray-900 group-hover:text-gray-600 line-clamp-1">
                          {event.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {format(new Date(event.start_date), 'EEE, d. MMM · HH:mm', { locale: de })} Uhr
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
