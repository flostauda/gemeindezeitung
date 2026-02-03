import { notFound } from 'next/navigation'
import { getTenantBySlug } from '@/lib/tenant'
import { TenantProvider } from '@/lib/tenant-context'
import Link from 'next/link'

interface VillageLayoutProps {
  children: React.ReactNode
  params: Promise<{ village_slug: string }>
}

export default async function VillageLayout({
  children,
  params,
}: VillageLayoutProps) {
  const { village_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  return (
    <TenantProvider tenant={tenant}>
      <div className="min-h-screen bg-white">
        <header
          className="border-b"
          style={{ borderColor: tenant.primary_color }}
        >
          <div className="mx-auto max-w-6xl px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href={`/v/${village_slug}`} className="flex items-center gap-3">
                {tenant.logo_url && (
                  <img
                    src={tenant.logo_url}
                    alt={tenant.name}
                    className="h-10 w-10 object-contain"
                  />
                )}
                <h1
                  className="text-2xl font-bold"
                  style={{ color: tenant.primary_color }}
                >
                  {tenant.name}
                </h1>
              </Link>
              <nav className="flex items-center gap-6">
                <Link
                  href={`/v/${village_slug}/artikel`}
                  className="text-gray-600 hover:text-gray-900"
                >
                  Artikel
                </Link>
                <Link
                  href={`/v/${village_slug}/vereine`}
                  className="text-gray-600 hover:text-gray-900"
                >
                  Vereine
                </Link>
                <Link
                  href={`/v/${village_slug}/veranstaltungen`}
                  className="text-gray-600 hover:text-gray-900"
                >
                  Veranstaltungen
                </Link>
              </nav>
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t bg-gray-50 py-8">
          <div className="mx-auto max-w-6xl px-4 text-center text-sm text-gray-500">
            © {new Date().getFullYear()} {tenant.name}. Alle Rechte vorbehalten.
          </div>
        </footer>
      </div>
    </TenantProvider>
  )
}
