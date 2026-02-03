import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Edit } from 'lucide-react'

export default async function VereinePage() {
  const supabase = await createClient()

  const { data: vereine, error } = await supabase
    .from('vereine')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    return <div>Fehler beim Laden der Vereine: {error.message}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vereine</h1>
          <p className="mt-1 text-gray-600">
            Verwalten Sie lokale Vereine und Organisationen
          </p>
        </div>
        <Link href="/admin/vereine/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Neuer Verein
          </Button>
        </Link>
      </div>

      {vereine && vereine.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vereine.map((verein) => (
            <Card key={verein.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{verein.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600">
                  {verein.contact_email && (
                    <p>{verein.contact_email}</p>
                  )}
                  {verein.website && (
                    <p className="truncate">{verein.website}</p>
                  )}
                </div>
                <div className="mt-4">
                  <Link href={`/admin/vereine/${verein.id}/edit`}>
                    <Button variant="outline" size="sm" className="w-full">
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
            <p className="text-gray-500">Noch keine Vereine vorhanden</p>
            <Link href="/admin/vereine/new" className="mt-4">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Ersten Verein erstellen
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
