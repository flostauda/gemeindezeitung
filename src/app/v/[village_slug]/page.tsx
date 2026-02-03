import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, ArrowRight } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface VillageHomeProps {
  params: Promise<{ village_slug: string }>
}

export default async function VillageHomePage({ params }: VillageHomeProps) {
  const { village_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  const supabase = await createClient()

  const [postsResult, eventsResult, vereineResult] = await Promise.all([
    supabase
      .from('posts')
      .select('*')
      .eq('tenant_id', tenant.id)
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(4),
    supabase
      .from('veranstaltungen')
      .select('*')
      .eq('tenant_id', tenant.id)
      .eq('is_published', true)
      .gte('start_date', new Date().toISOString())
      .order('start_date', { ascending: true })
      .limit(5),
    supabase
      .from('vereine')
      .select('*')
      .eq('tenant_id', tenant.id)
      .order('name', { ascending: true })
      .limit(6),
  ])

  const posts = postsResult.data || []
  const events = eventsResult.data || []
  const vereine = vereineResult.data || []

  return (
    <div>
      <section
        className="py-16"
        style={{ backgroundColor: `${tenant.primary_color}10` }}
      >
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
            Willkommen in {tenant.name}
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Neuigkeiten, Veranstaltungen und Vereine aus unserer Gemeinde
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Aktuelles</h2>
            <Link
              href={`/v/${village_slug}/artikel`}
              className="flex items-center text-sm font-medium hover:underline"
              style={{ color: tenant.primary_color }}
            >
              Alle Artikel <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          {posts.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {posts.map((post) => (
                <Link key={post.id} href={`/v/${village_slug}/artikel/${post.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    {post.cover_image && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={post.cover_image}
                          alt={post.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <div className="text-sm text-gray-500">
                        {post.published_at &&
                          format(new Date(post.published_at), 'dd. MMMM yyyy', {
                            locale: de,
                          })}
                      </div>
                      <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                    </CardHeader>
                    {post.excerpt && (
                      <CardContent>
                        <p className="text-gray-600 line-clamp-2">{post.excerpt}</p>
                      </CardContent>
                    )}
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Noch keine Artikel vorhanden.</p>
          )}
        </div>
      </section>

      <section className="py-12 bg-gray-50">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Kommende Veranstaltungen</h2>
            <Link
              href={`/v/${village_slug}/veranstaltungen`}
              className="flex items-center text-sm font-medium hover:underline"
              style={{ color: tenant.primary_color }}
            >
              Alle Veranstaltungen <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          {events.length > 0 ? (
            <div className="space-y-4">
              {events.map((event) => (
                <Link key={event.id} href={`/v/${village_slug}/veranstaltungen/${event.slug}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="flex items-center gap-6 py-4">
                      <div
                        className="flex flex-col items-center justify-center rounded-lg p-3 text-white min-w-[70px]"
                        style={{ backgroundColor: tenant.primary_color }}
                      >
                        <span className="text-2xl font-bold">
                          {format(new Date(event.start_date), 'dd', { locale: de })}
                        </span>
                        <span className="text-xs uppercase">
                          {format(new Date(event.start_date), 'MMM', { locale: de })}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{event.title}</h3>
                        <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(event.start_date), 'HH:mm', { locale: de })} Uhr
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Keine kommenden Veranstaltungen.</p>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Unsere Vereine</h2>
            <Link
              href={`/v/${village_slug}/vereine`}
              className="flex items-center text-sm font-medium hover:underline"
              style={{ color: tenant.primary_color }}
            >
              Alle Vereine <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          {vereine.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-3">
              {vereine.map((verein) => (
                <Link key={verein.id} href={`/v/${village_slug}/vereine/${verein.slug}`}>
                  <Card className="h-full hover:shadow-md transition-shadow">
                    <CardContent className="flex items-center gap-4 py-4">
                      {verein.logo_url ? (
                        <img
                          src={verein.logo_url}
                          alt={verein.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-full text-white font-bold"
                          style={{ backgroundColor: tenant.primary_color }}
                        >
                          {verein.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900">{verein.name}</h3>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Noch keine Vereine vorhanden.</p>
          )}
        </div>
      </section>
    </div>
  )
}
