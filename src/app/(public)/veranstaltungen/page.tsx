import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Calendar, MapPin, Clock, Users } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { siteConfig } from '@/lib/config'
import type { Veranstaltung } from '@/lib/supabase/types'

export default async function VeranstaltungenPage() {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('veranstaltungen')
    .select(`
      *,
      verein:vereine(name, slug)
    `)
    .eq('is_published', true)
    .gte('start_date', new Date().toISOString())
    .order('start_date', { ascending: true })

  const allEvents = (events as (Veranstaltung & { verein?: { name: string; slug: string } })[]) || []

  // Group events by month
  const groupedEvents: Record<string, typeof allEvents> = {}
  allEvents.forEach((event) => {
    const monthKey = format(new Date(event.start_date), 'yyyy-MM')
    if (!groupedEvents[monthKey]) {
      groupedEvents[monthKey] = []
    }
    groupedEvents[monthKey].push(event)
  })

  return (
    <div className="py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <h1 className="text-2xl font-semibold text-gray-900">Events</h1>
          <p className="text-gray-500 text-sm mt-1">Veranstaltungen in {siteConfig.name}</p>
        </div>

        {allEvents.length > 0 ? (
          <div className="space-y-10">
            {Object.entries(groupedEvents).map(([monthKey, monthEvents]) => (
              <div key={monthKey}>
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4 pb-2 border-b border-gray-200">
                  {format(new Date(monthKey + '-01'), 'MMMM yyyy', { locale: de })}
                </h2>
                
                {/* Event Cards Grid - Eventbrite Style */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {monthEvents.map((event) => (
                    <Link key={event.id} href={`/veranstaltungen/${event.slug}`} className="group block">
                      <article className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg hover:border-gray-300 transition-all h-full flex flex-col">
                        {/* Event Image */}
                        {event.cover_image ? (
                          <div className="aspect-[16/9] overflow-hidden">
                            <img
                              src={event.cover_image}
                              alt={event.title}
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        ) : (
                          <div 
                            className="aspect-[16/9] flex items-center justify-center"
                            style={{ background: `linear-gradient(135deg, ${siteConfig.primaryColor}15, ${siteConfig.accentColor}10)` }}
                          >
                            <Calendar className="h-12 w-12" style={{ color: siteConfig.primaryColor, opacity: 0.3 }} />
                          </div>
                        )}
                        
                        {/* Event Content */}
                        <div className="p-4 flex-1 flex flex-col">
                          {/* Date - Large and prominent */}
                          <div className="flex items-baseline gap-2 mb-2">
                            <span 
                              className="text-sm font-semibold uppercase"
                              style={{ color: siteConfig.primaryColor }}
                            >
                              {format(new Date(event.start_date), 'EEE', { locale: de })}
                            </span>
                            <span className="text-sm text-gray-500">
                              {format(new Date(event.start_date), 'd. MMMM', { locale: de })}
                            </span>
                            <span className="text-sm text-gray-400">·</span>
                            <span className="text-sm text-gray-500">
                              {format(new Date(event.start_date), 'HH:mm', { locale: de })} Uhr
                            </span>
                          </div>
                          
                          {/* Title */}
                          <h3 className="font-semibold text-gray-900 group-hover:text-gray-600 line-clamp-2 mb-2 flex-1">
                            {event.title}
                          </h3>
                          
                          {/* Location & Organizer */}
                          <div className="space-y-1 text-sm text-gray-500">
                            {event.location && (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                                <span className="truncate">{event.location}</span>
                              </div>
                            )}
                            {event.verein && (
                              <div className="flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5 flex-shrink-0" />
                                <span className="truncate">{event.verein.name}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Keine kommenden Events.</p>
          </div>
        )}
      </div>
    </div>
  )
}
