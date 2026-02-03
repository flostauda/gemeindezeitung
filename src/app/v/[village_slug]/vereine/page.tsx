import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'

interface VereinPageProps {
  params: Promise<{ village_slug: string }>
}

export default async function VereinePage({ params }: VereinPageProps) {
  const { village_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  const supabase = await createClient()

  const { data: vereine } = await supabase
    .from('vereine')
    .select('*')
    .eq('tenant_id', tenant.id)
    .order('name', { ascending: true })

  return (
    <div className="py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Unsere Vereine</h1>

        {vereine && vereine.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vereine.map((verein) => (
              <Link key={verein.id} href={`/v/${village_slug}/vereine/${verein.slug}`}>
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardContent className="flex items-center gap-4 py-6">
                    {verein.logo_url ? (
                      <img
                        src={verein.logo_url}
                        alt={verein.name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-16 w-16 items-center justify-center rounded-full text-white text-xl font-bold"
                        style={{ backgroundColor: tenant.primary_color }}
                      >
                        {verein.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">{verein.name}</h3>
                      {verein.contact_email && (
                        <p className="text-sm text-gray-500">{verein.contact_email}</p>
                      )}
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
    </div>
  )
}
