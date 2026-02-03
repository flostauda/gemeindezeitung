import { createClient } from '@/lib/supabase/server'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, MapPin, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface EventDetailProps {
  params: Promise<{ village_slug: string; event_slug: string }>
}

function renderTiptapContent(content: unknown): React.ReactNode {
  if (!content || typeof content !== 'object') return null
  
  const doc = content as { type?: string; content?: unknown[] }
  if (doc.type !== 'doc' || !Array.isArray(doc.content)) return null

  return doc.content.map((node, index) => {
    const n = node as { type?: string; content?: unknown[]; attrs?: Record<string, unknown> }
    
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

    switch (n.type) {
      case 'paragraph':
        return <p key={index} className="mb-4">{renderInline(n.content)}</p>
      default:
        return null
    }
  })
}

export default async function EventDetailPage({ params }: EventDetailProps) {
  const { village_slug, event_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  const supabase = await createClient()

  const { data: event } = await supabase
    .from('veranstaltungen')
    .select(`
      *,
      verein:vereine(name, slug)
    `)
    .eq('tenant_id', tenant.id)
    .eq('slug', event_slug)
    .eq('is_published', true)
    .single()

  if (!event) {
    notFound()
  }

  return (
    <div className="py-12">
      <div className="mx-auto max-w-3xl px-4">
        <Link
          href={`/v/${village_slug}/veranstaltungen`}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Zurück zu allen Veranstaltungen
        </Link>

        {event.cover_image && (
          <div className="aspect-video overflow-hidden rounded-lg mb-8">
            <img
              src={event.cover_image}
              alt={event.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <h1 className="text-4xl font-bold text-gray-900 mb-6">{event.title}</h1>

        <Card className="mb-8">
          <CardContent className="py-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: tenant.primary_color }}
                >
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {format(new Date(event.start_date), 'EEEE, dd. MMMM yyyy', {
                      locale: de,
                    })}
                  </p>
                  <p className="text-sm text-gray-500">
                    {format(new Date(event.start_date), 'HH:mm', { locale: de })} Uhr
                    {event.end_date && (
                      <> - {format(new Date(event.end_date), 'HH:mm', { locale: de })} Uhr</>
                    )}
                  </p>
                </div>
              </div>

              {event.location && (
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: tenant.primary_color }}
                  >
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Ort</p>
                    <p className="text-sm text-gray-500">{event.location}</p>
                  </div>
                </div>
              )}

              {event.verein && (
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: tenant.primary_color }}
                  >
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Veranstalter</p>
                    <Link
                      href={`/v/${village_slug}/vereine/${event.verein.slug}`}
                      className="text-sm hover:underline"
                      style={{ color: tenant.primary_color }}
                    >
                      {event.verein.name}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {event.description && (
          <div className="prose prose-lg max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Details</h2>
            {renderTiptapContent(event.description)}
          </div>
        )}
      </div>
    </div>
  )
}
