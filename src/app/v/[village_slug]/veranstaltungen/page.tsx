import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar, MapPin } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface VeranstaltungenPageProps {
  params: Promise<{ village_slug: string }>
}

export default async function VeranstaltungenPage({ params }: VeranstaltungenPageProps) {
  const { village_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  const supabase = await createClient()

  const { data: events } = await supabase
    .from('veranstaltungen')
    .select(`
      *,
      verein:vereine(name)
    `)
    .eq('tenant_id', tenant.id)
    .eq('is_published', true)
    .gte('start_date', new Date().toISOString())
    .order('start_date', { ascending: true })

  return (
    <div className="py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Veranstaltungen</h1>

        {events && events.length > 0 ? (
          <div className="space-y-4">
            {events.map((event) => (
              <Link key={event.id} href={`/v/${village_slug}/veranstaltungen/${event.slug}`}>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="flex items-center gap-6 py-6">
                    <div
                      className="flex flex-col items-center justify-center rounded-lg p-4 text-white min-w-[80px]"
                      style={{ backgroundColor: tenant.primary_color }}
                    >
                      <span className="text-3xl font-bold">
                        {format(new Date(event.start_date), 'dd', { locale: de })}
                      </span>
                      <span className="text-sm uppercase">
                        {format(new Date(event.start_date), 'MMM', { locale: de })}
                      </span>
                      <span className="text-xs">
                        {format(new Date(event.start_date), 'yyyy', { locale: de })}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900">{event.title}</h3>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(event.start_date), 'HH:mm', { locale: de })} Uhr
                          {event.end_date && (
                            <> - {format(new Date(event.end_date), 'HH:mm', { locale: de })} Uhr</>
                          )}
                        </span>
                        {event.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {event.location}
                          </span>
                        )}
                        {event.verein && (
                          <span className="text-gray-400">
                            von {event.verein.name}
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
    </div>
  )
}
