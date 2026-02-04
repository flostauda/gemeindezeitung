import Link from 'next/link'
import { Mail, Phone, MapPin, ExternalLink } from 'lucide-react'
import { siteConfig } from '@/lib/config'

interface PublicLayoutProps {
  children: React.ReactNode
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        {/* Top bar with branding */}
        <div style={{ backgroundColor: siteConfig.primaryColor }}>
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-center justify-between h-12">
              <Link href="/" className="flex items-center gap-2 text-white">
                <span className="text-xl font-bold tracking-tight">{siteConfig.name}</span>
                <span className="hidden sm:inline text-white/70 text-sm">| {siteConfig.tagline}</span>
              </Link>
              <div className="hidden sm:flex items-center gap-4 text-white/80 text-xs">
                <span>{siteConfig.contact.address}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Navigation bar */}
        <div className="bg-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <nav className="flex items-center justify-between h-12">
              <div className="flex items-center gap-8">
                <Link 
                  href="/" 
                  className="text-sm font-medium text-gray-900 hover:text-gray-600 border-b-2 border-transparent hover:border-gray-900 pb-3 pt-3 -mb-px transition-colors"
                >
                  Home
                </Link>
                <Link 
                  href="/artikel" 
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900 pb-3 pt-3 -mb-px transition-colors"
                >
                  Aktuelles
                </Link>
                <Link 
                  href="/veranstaltungen" 
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900 pb-3 pt-3 -mb-px transition-colors"
                >
                  Events
                </Link>
                <Link 
                  href="/vereine" 
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900 pb-3 pt-3 -mb-px transition-colors"
                >
                  Vereine
                </Link>
                <Link 
                  href="/ueber-uns" 
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900 pb-3 pt-3 -mb-px transition-colors"
                >
                  Über uns
                </Link>
              </div>

              {/* Mobile menu */}
              <button className="md:hidden p-2 text-gray-600 hover:text-gray-900" aria-label="Menü">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div 
                  className="w-8 h-8 rounded flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: siteConfig.primaryColor }}
                >
                  S
                </div>
                <span className="font-semibold text-gray-900">{siteConfig.name} {siteConfig.tagline}</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {siteConfig.description}
              </p>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Navigation</h3>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/artikel" className="text-gray-600 hover:text-gray-900">Aktuelles</Link></li>
                  <li><Link href="/veranstaltungen" className="text-gray-600 hover:text-gray-900">Events</Link></li>
                  <li><Link href="/vereine" className="text-gray-600 hover:text-gray-900">Vereine</Link></li>
                  <li><Link href="/ueber-uns" className="text-gray-600 hover:text-gray-900">Über uns</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-3 text-sm">Rechtliches</h3>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/impressum" className="text-gray-600 hover:text-gray-900">Impressum</Link></li>
                  <li><Link href="/datenschutz" className="text-gray-600 hover:text-gray-900">Datenschutz</Link></li>
                  <li>
                    <a href="https://gemeinde.sexten.it" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900 inline-flex items-center gap-1">
                      Gemeinde <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3 text-sm">Kontakt</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  {siteConfig.contact.address}
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  {siteConfig.contact.phone}
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  {siteConfig.contact.email}
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-200 mt-8 pt-6 text-center text-xs text-gray-500">
            © {new Date().getFullYear()} {siteConfig.name} {siteConfig.tagline}
          </div>
        </div>
      </footer>
    </div>
  )
}
