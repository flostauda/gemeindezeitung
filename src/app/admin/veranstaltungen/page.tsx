import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, MapPin, Calendar } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

export default async function VeranstaltungenPage() {
  const supabase = await createClient()

  const { data: veranstaltungen, error } = await supabase
    .from('veranstaltungen')
    .select(`
      *,
      verein:vereine(name)
    `)
    .order('start_date', { ascending: true })

  if (error) {
    return <div>Fehler beim Laden der Veranstaltungen: {error.message}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Veranstaltungen</h1>
          <p className="mt-1 text-gray-600">
            Verwalten Sie lokale Events und Termine
          </p>
        </div>
        <Link href="/admin/veranstaltungen/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Neue Veranstaltung
          </Button>
        </Link>
      </div>

      {veranstaltungen && veranstaltungen.length > 0 ? (
        <div className="grid gap-4">
          {veranstaltungen.map((event) => (
            <Card key={event.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{event.title}</CardTitle>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(event.start_date), 'dd. MMMM yyyy, HH:mm', {
                          locale: de,
                        })}
                        {event.end_date && (
                          <> - {format(new Date(event.end_date), 'HH:mm', { locale: de })}</>
                        )}
                      </span>
                      {event.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {event.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {event.verein && (
                      <Badge variant="secondary">{event.verein.name}</Badge>
                    )}
                    <Badge variant={event.is_published ? 'default' : 'outline'}>
                      {event.is_published ? 'Veröffentlicht' : 'Entwurf'}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-end">
                  <Link href={`/admin/veranstaltungen/${event.id}/edit`}>
                    <Button variant="outline" size="sm">
                      <Edit className="mr-1 h-4 w-4" />
                      Bearbeiten
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-gray-500">Noch keine Veranstaltungen vorhanden</p>
            <Link href="/admin/veranstaltungen/new" className="mt-4">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Erste Veranstaltung erstellen
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
