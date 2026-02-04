import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, MapPin, Users, FileText } from 'lucide-react'
import type { Post } from '@/lib/supabase/types'
import { Card, CardContent } from '@/components/ui/card'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { siteConfig } from '@/lib/config'

interface EventDetailProps {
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
      return <p key={index} className="mb-4">{renderInline(n.content)}</p>
    }
    return null
  })
}

export default async function EventDetailPage({ params }: EventDetailProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: event } = await supabase
    .from('veranstaltungen')
    .select(`
      *,
      verein:vereine(name, slug)
    `)
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (!event) {
    notFound()
  }

  // Fetch linked articles
  const { data: linkedArticles } = await supabase
    .from('posts')
    .select('id, title, slug, published_at, author_name')
    .eq('veranstaltung_id', event.id)
    .eq('is_published', true)
    .order('published_at', { ascending: false })

  return (
    <div className="py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/veranstaltungen"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Alle Events
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Cover Image */}
            {event.cover_image && (
              <div className="aspect-[2/1] overflow-hidden rounded mb-6">
                <img
                  src={event.cover_image}
                  alt={event.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-6">{event.title}</h1>

            {/* Description */}
            {event.description && (
              <div className="prose-article">
                {renderTiptapContent(event.description)}
              </div>
            )}

            {/* Linked Articles */}
            {linkedArticles && linkedArticles.length > 0 && (
              <div className="mt-10 pt-6 border-t border-gray-200">
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Artikel zu diesem Event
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

          {/* Sidebar - Event Info Card */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24">
              {/* Event Info Card */}
              <div className="bg-gray-50 rounded-lg p-5 mb-6">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Event-Details</h3>
                
                {/* Date & Time */}
                <div className="flex items-start gap-3 mb-4">
                  <div 
                    className="w-10 h-10 rounded flex items-center justify-center text-white flex-shrink-0"
                    style={{ backgroundColor: siteConfig.primaryColor }}
                  >
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {format(new Date(event.start_date), 'EEEE', { locale: de })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(event.start_date), 'd. MMMM yyyy', { locale: de })}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(event.start_date), 'HH:mm', { locale: de })} Uhr
                      {event.end_date && (
                        <> – {format(new Date(event.end_date), 'HH:mm', { locale: de })} Uhr</>
                      )}
                    </p>
                  </div>
                </div>

                {/* Location */}
                {event.location && (
                  <div className="flex items-start gap-3 mb-4">
                    <div 
                      className="w-10 h-10 rounded flex items-center justify-center text-white flex-shrink-0"
                      style={{ backgroundColor: siteConfig.primaryColor }}
                    >
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Ort</p>
                      <p className="text-sm text-gray-600">{event.location}</p>
                    </div>
                  </div>
                )}

                {/* Organizer */}
                {event.verein && (
                  <div className="flex items-start gap-3">
                    <div 
                      className="w-10 h-10 rounded flex items-center justify-center text-white flex-shrink-0"
                      style={{ backgroundColor: siteConfig.primaryColor }}
                    >
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Veranstalter</p>
                      <Link
                        href={`/vereine/${event.verein.slug}`}
                        className="text-sm hover:underline"
                        style={{ color: siteConfig.primaryColor }}
                      >
                        {event.verein.name}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
