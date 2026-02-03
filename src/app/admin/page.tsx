import { createClient } from '@/lib/supabase/server'
import { getCurrentUserProfile, getCurrentUserTenant } from '@/lib/tenant'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Users, Calendar } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const profile = await getCurrentUserProfile()
  const tenant = await getCurrentUserTenant()

  if (!profile || !tenant) {
    return <div>Fehler beim Laden des Profils</div>
  }

  const [postsResult, vereineResult, veranstaltungenResult] = await Promise.all([
    supabase.from('posts').select('id', { count: 'exact', head: true }),
    supabase.from('vereine').select('id', { count: 'exact', head: true }),
    supabase.from('veranstaltungen').select('id', { count: 'exact', head: true }),
  ])

  const stats = [
    {
      name: 'Artikel',
      value: postsResult.count ?? 0,
      icon: FileText,
      href: '/admin/posts',
    },
    {
      name: 'Vereine',
      value: vereineResult.count ?? 0,
      icon: Users,
      href: '/admin/vereine',
    },
    {
      name: 'Veranstaltungen',
      value: veranstaltungenResult.count ?? 0,
      icon: Calendar,
      href: '/admin/veranstaltungen',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Willkommen zurück, {profile.full_name || 'Benutzer'}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.name}
              </CardTitle>
              <stat.icon className="h-5 w-5 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gemeinde</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm text-gray-500">Name</dt>
                <dd className="font-medium">{tenant.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Slug</dt>
                <dd className="font-medium">/v/{tenant.slug}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ihr Profil</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm text-gray-500">Name</dt>
                <dd className="font-medium">{profile.full_name || '-'}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Rolle</dt>
                <dd className="font-medium capitalize">{profile.role}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
