import { Mail } from 'lucide-react'
import { siteConfig } from '@/lib/config'

export default function UeberUnsPage() {
  return (
    <div className="py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8 pb-6 border-b border-gray-200">
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">Über uns</h1>
          <p className="text-gray-500 mt-2">Die digitale Gemeindezeitung für {siteConfig.name}</p>
        </div>

        {/* Content */}
        <div className="prose-article">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Was ist die {siteConfig.name} {siteConfig.tagline}?</h2>
          <p>
            Die {siteConfig.name} {siteConfig.tagline} ist die digitale Informationsplattform für unsere Gemeinde. 
            Hier finden Sie aktuelle Neuigkeiten, Veranstaltungen und Informationen über die Vereine in {siteConfig.name}.
          </p>
          <p>
            Unser Ziel ist es, das Gemeindeleben sichtbarer zu machen und allen Bürgerinnen und Bürgern 
            einen einfachen Zugang zu lokalen Informationen zu bieten.
          </p>

          <h2 className="text-xl font-semibold text-gray-900 mb-4 mt-8">Was bieten wir?</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-600">
            <li><strong>Aktuelles:</strong> Berichte und Neuigkeiten aus der Gemeinde</li>
            <li><strong>Events:</strong> Übersicht aller kommenden Veranstaltungen</li>
            <li><strong>Vereine:</strong> Profile und Informationen zu allen lokalen Vereinen</li>
          </ul>

          <h2 className="text-xl font-semibold text-gray-900 mb-4 mt-8">Mitmachen</h2>
          <p>
            Die {siteConfig.tagline} lebt von der Beteiligung der Gemeinde. Vereine können ihre 
            Veranstaltungen eintragen und über ihre Aktivitäten berichten. Wenn Sie einen Beitrag 
            veröffentlichen möchten oder Fragen haben, kontaktieren Sie uns gerne.
          </p>

          <h2 className="text-xl font-semibold text-gray-900 mb-4 mt-8">Kontakt</h2>
          <p>
            Bei Fragen, Anregungen oder wenn Sie einen Artikel einreichen möchten, erreichen Sie uns unter:
          </p>
        </div>

        {/* Contact Card */}
        <div className="mt-6 bg-gray-50 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded flex items-center justify-center text-white"
              style={{ backgroundColor: siteConfig.primaryColor }}
            >
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">E-Mail</p>
              <a 
                href={`mailto:${siteConfig.contact.email}`}
                className="text-sm hover:underline"
                style={{ color: siteConfig.primaryColor }}
              >
                {siteConfig.contact.email}
              </a>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-sm text-gray-500">
          <p>
            Die {siteConfig.name} {siteConfig.tagline} ist ein Projekt der Gemeinde {siteConfig.name}.
          </p>
        </div>
      </div>
    </div>
  )
}
