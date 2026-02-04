import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { siteConfig } from '@/lib/config'
import { createClient } from '@/lib/supabase/server'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id)
    .single()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Einstellungen</h1>
        <p className="mt-1 text-gray-600">
          Informationen zur Gemeinde und Ihrem Profil
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gemeinde</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium">{siteConfig.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Öffentliche Seite</p>
              <p className="font-medium">/</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Primärfarbe</p>
              <div className="flex items-center gap-2">
                <div 
                  className="w-6 h-6 rounded" 
                  style={{ backgroundColor: siteConfig.primaryColor }}
                />
                <span className="font-medium">{siteConfig.primaryColor}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kontakt</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Adresse</p>
              <p className="font-medium">{siteConfig.contact.address}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Telefon</p>
              <p className="font-medium">{siteConfig.contact.phone}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">E-Mail</p>
              <p className="font-medium">{siteConfig.contact.email}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ihr Profil</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium">{profile?.full_name || '-'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">E-Mail</p>
              <p className="font-medium">{user?.email || '-'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Rolle</p>
              <p className="font-medium capitalize">{profile?.role || '-'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hinweis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Die Einstellungen für die Gemeinde werden in der Datei{' '}
              <code className="bg-gray-100 px-1 rounded">src/lib/config.ts</code>{' '}
              konfiguriert. Änderungen dort erfordern einen Neustart des Servers.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
