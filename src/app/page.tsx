import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Newspaper, Users, Calendar, ArrowRight } from 'lucide-react'

export default async function Home() {
  const supabase = await createClient()
  
  const { data: tenants } = await supabase
    .from('tenants')
    .select('*')
    .order('name', { ascending: true })

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Gemeindezeitung</h1>
          <Link href="/auth/login">
            <Button variant="outline">Admin Login</Button>
          </Link>
        </div>
      </header>

      <main>
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 text-center">
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              Ihre digitale Gemeindezeitung
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-12">
              Neuigkeiten, Veranstaltungen und Vereine aus Ihrer Gemeinde – 
              alles an einem Ort.
            </p>
            
            <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
              <div className="flex flex-col items-center p-6">
                <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                  <Newspaper className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Artikel</h3>
                <p className="text-gray-600 text-sm">
                  Aktuelle Nachrichten und Berichte aus Ihrer Gemeinde
                </p>
              </div>
              <div className="flex flex-col items-center p-6">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Vereine</h3>
                <p className="text-gray-600 text-sm">
                  Lokale Vereine und Organisationen präsentieren sich
                </p>
              </div>
              <div className="flex flex-col items-center p-6">
                <div className="h-16 w-16 rounded-full bg-purple-100 flex items-center justify-center mb-4">
                  <Calendar className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Veranstaltungen</h3>
                <p className="text-gray-600 text-sm">
                  Termine und Events in Ihrer Umgebung
                </p>
              </div>
            </div>
          </div>
        </section>

        {tenants && tenants.length > 0 && (
          <section className="py-16 bg-gray-50">
            <div className="mx-auto max-w-6xl px-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                Teilnehmende Gemeinden
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tenants.map((tenant) => (
                  <Link key={tenant.id} href={`/v/${tenant.slug}`}>
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardContent className="flex items-center justify-between py-6">
                        <div className="flex items-center gap-4">
                          {tenant.logo_url ? (
                            <img
                              src={tenant.logo_url}
                              alt={tenant.name}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div
                              className="h-12 w-12 rounded-full flex items-center justify-center text-white font-bold"
                              style={{ backgroundColor: tenant.primary_color }}
                            >
                              {tenant.name.charAt(0)}
                            </div>
                          )}
                          <span className="font-semibold text-gray-900">
                            {tenant.name}
                          </span>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-400" />
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Gemeindezeitung. Alle Rechte vorbehalten.
        </div>
      </footer>
    </div>
  )
}
