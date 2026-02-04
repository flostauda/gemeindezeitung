import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { siteConfig } from '@/lib/config'
import { Mail, Phone, Globe, ArrowRight } from 'lucide-react'
import type { Verein } from '@/lib/supabase/types'

export default async function VereinePage() {
  const supabase = await createClient()

  const { data: vereine } = await supabase
    .from('vereine')
    .select('*')
    .order('name', { ascending: true })

  const allVereine = (vereine as Verein[]) || []

  return (
    <div className="py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <h1 className="text-2xl font-semibold text-gray-900">Vereine</h1>
          <p className="text-gray-500 text-sm mt-1">Das Vereinsleben in {siteConfig.name}</p>
        </div>

        {allVereine.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allVereine.map((verein) => (
              <Link key={verein.id} href={`/vereine/${verein.slug}`} className="group">
                <article className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-gray-300 transition-all h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    {verein.logo_url ? (
                      <img
                        src={verein.logo_url}
                        alt={verein.name}
                        className="h-12 w-12 rounded object-cover flex-shrink-0"
                      />
                    ) : (
                      <div
                        className="h-12 w-12 rounded flex items-center justify-center text-white text-lg font-bold flex-shrink-0"
                        style={{ backgroundColor: siteConfig.primaryColor }}
                      >
                        {verein.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h2 className="font-medium text-gray-900 group-hover:text-gray-600 transition-colors">
                        {verein.name}
                      </h2>
                      {verein.address && (
                        <p className="text-xs text-gray-500 truncate">{verein.address}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-1" />
                  
                  <div className="flex items-center gap-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
                    {verein.contact_email && <Mail className="h-3.5 w-3.5" />}
                    {verein.contact_phone && <Phone className="h-3.5 w-3.5" />}
                    {verein.website && <Globe className="h-3.5 w-3.5" />}
                    <ArrowRight className="h-3.5 w-3.5 ml-auto group-hover:translate-x-1 transition-transform" />
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-500">Noch keine Vereine vorhanden.</p>
          </div>
        )}
      </div>
    </div>
  )
}
