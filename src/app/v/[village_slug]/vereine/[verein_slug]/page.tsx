import { createClient } from '@/lib/supabase/server'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Phone, Globe, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface VereinDetailProps {
  params: Promise<{ village_slug: string; verein_slug: string }>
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

export default async function VereinDetailPage({ params }: VereinDetailProps) {
  const { village_slug, verein_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  const supabase = await createClient()

  const { data: verein } = await supabase
    .from('vereine')
    .select('*')
    .eq('tenant_id', tenant.id)
    .eq('slug', verein_slug)
    .single()

  if (!verein) {
    notFound()
  }

  return (
    <div className="py-12">
      <div className="mx-auto max-w-3xl px-4">
        <Link
          href={`/v/${village_slug}/vereine`}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Zurück zu allen Vereinen
        </Link>

        <div className="flex items-center gap-6 mb-8">
          {verein.logo_url ? (
            <img
              src={verein.logo_url}
              alt={verein.name}
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : (
            <div
              className="flex h-24 w-24 items-center justify-center rounded-full text-white text-3xl font-bold"
              style={{ backgroundColor: tenant.primary_color }}
            >
              {verein.name.charAt(0)}
            </div>
          )}
          <h1 className="text-4xl font-bold text-gray-900">{verein.name}</h1>
        </div>

        {(verein.contact_email || verein.contact_phone || verein.website || verein.address) && (
          <Card className="mb-8">
            <CardContent className="py-6">
              <h2 className="font-semibold text-gray-900 mb-4">Kontakt</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {verein.contact_email && (
                  <a
                    href={`mailto:${verein.contact_email}`}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                  >
                    <Mail className="h-4 w-4" />
                    {verein.contact_email}
                  </a>
                )}
                {verein.contact_phone && (
                  <a
                    href={`tel:${verein.contact_phone}`}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                  >
                    <Phone className="h-4 w-4" />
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
                    <Globe className="h-4 w-4" />
                    Website besuchen
                  </a>
                )}
                {verein.address && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    {verein.address}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {verein.description && (
          <div className="prose prose-lg max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Über uns</h2>
            {renderTiptapContent(verein.description)}
          </div>
        )}
      </div>
    </div>
  )
}
