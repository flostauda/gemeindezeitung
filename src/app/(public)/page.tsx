import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Calendar, Users, Clock, ArrowRight, MapPin } from 'lucide-react'
import { format, isAfter, subHours } from 'date-fns'
import { de } from 'date-fns/locale'
import { siteConfig } from '@/lib/config'
import type { Post, Veranstaltung, Verein, Category } from '@/lib/supabase/types'

function isNew(dateString: string | null): boolean {
  if (!dateString) return false
  return isAfter(new Date(dateString), subHours(new Date(), 48))
}

function getReadingTime(content: unknown): number {
  if (!content) return 1
  const text = JSON.stringify(content)
  const words = text.split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

export default async function HomePage() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      category:categories(id, name, slug)
    `)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(8)

  const { data: events } = await supabase
    .from('veranstaltungen')
    .select(`
      *,
      verein:vereine(name, slug)
    `)
    .eq('is_published', true)
    .gte('start_date', new Date().toISOString())
    .order('start_date', { ascending: true })
    .limit(4)

  const { data: vereine } = await supabase
    .from('vereine')
    .select('*')
    .limit(8)

  const allPosts = (posts as (Post & { category?: Category })[]) || []
  const allEvents = (events as (Veranstaltung & { verein?: { name: string; slug: string } })[]) || []
  const allVereine = (vereine as Verein[]) || []

  const featuredPost = allPosts[0]
  const listPosts = allPosts.slice(1)

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Featured Article */}
            {featuredPost && (
              <Link href={`/artikel/${featuredPost.slug}`} className="group block mb-8">
                <article className="border-b border-gray-200 pb-8">
                  {featuredPost.cover_image && (
                    <div className="aspect-[2/1] overflow-hidden rounded mb-4">
                      <img
                        src={featuredPost.cover_image}
                        alt={featuredPost.title}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-2 text-xs">
                    {featuredPost.category && (
                      <span 
                        className="font-medium uppercase tracking-wide"
                        style={{ color: siteConfig.primaryColor }}
                      >
                        {featuredPost.category.name}
                      </span>
                    )}
                    {featuredPost.category && <span className="text-gray-300">·</span>}
                    <span className="text-gray-500">
                      {featuredPost.published_at && format(new Date(featuredPost.published_at), 'dd. MMMM yyyy', { locale: de })}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 group-hover:text-gray-600 transition-colors mb-3 leading-tight">
                    {featuredPost.title}
                  </h1>
                  {featuredPost.excerpt && (
                    <p className="text-gray-600 leading-relaxed line-clamp-2 font-serif">
                      {featuredPost.excerpt}
                    </p>
                  )}
                </article>
              </Link>
            )}

            {/* News List */}
            <div>
              <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4 pb-2 border-b border-gray-200">
                Aktuelles
              </h2>
              <div className="divide-y divide-gray-100">
                {listPosts.map((post) => (
                  <Link key={post.id} href={`/artikel/${post.slug}`} className="group block py-4">
                    <article className="flex gap-4">
                      {/* Square Thumbnail */}
                      <div className="flex-shrink-0">
                        {post.cover_image ? (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 overflow-hidden rounded">
                            <img
                              src={post.cover_image}
                              alt={post.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div 
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded flex items-center justify-center"
                            style={{ backgroundColor: `${siteConfig.primaryColor}10` }}
                          >
                            <span 
                              className="text-xl font-bold"
                              style={{ color: siteConfig.primaryColor, opacity: 0.3 }}
                            >
                              S
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 text-xs">
                          {post.category && (
                            <span 
                              className="font-medium uppercase tracking-wide"
                              style={{ color: siteConfig.primaryColor }}
                            >
                              {post.category.name}
                            </span>
                          )}
                          {post.category && <span className="text-gray-300">·</span>}
                          <span className="text-gray-500">
                            {post.published_at && format(new Date(post.published_at), 'dd. MMM yyyy', { locale: de })}
                          </span>
                          {isNew(post.published_at) && (
                            <>
                              <span className="text-gray-300">·</span>
                              <span className="text-red-500 font-medium">Neu</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-medium text-gray-900 group-hover:text-gray-600 transition-colors line-clamp-2 leading-snug">
                          {post.title}
                        </h3>
                        {post.author_name && (
                          <p className="text-xs text-gray-500 mt-1">
                            von {post.author_name} · {getReadingTime(post.content)} Min.
                          </p>
                        )}
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
              
              <Link 
                href="/artikel" 
                className="inline-flex items-center gap-1 text-sm font-medium mt-4 hover:underline"
                style={{ color: siteConfig.primaryColor }}
              >
                Alle Artikel anzeigen <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            {/* Events */}
            <div>
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                  <Calendar className="h-4 w-4" style={{ color: siteConfig.primaryColor }} />
                  Events
                </h2>
                <Link 
                  href="/veranstaltungen" 
                  className="text-xs font-medium hover:underline"
                  style={{ color: siteConfig.primaryColor }}
                >
                  Alle →
                </Link>
              </div>
              
              {allEvents.length > 0 ? (
                <div className="space-y-3">
                  {allEvents.map((event) => (
                    <Link key={event.id} href={`/veranstaltungen/${event.slug}`} className="group block">
                      <article className="flex gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                        {/* Date Badge */}
                        <div 
                          className="w-12 h-12 rounded flex flex-col items-center justify-center text-white flex-shrink-0"
                          style={{ backgroundColor: siteConfig.primaryColor }}
                        >
                          <span className="text-lg font-bold leading-none">{format(new Date(event.start_date), 'd')}</span>
                          <span className="text-[10px] uppercase opacity-80">{format(new Date(event.start_date), 'MMM', { locale: de })}</span>
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm text-gray-900 group-hover:text-gray-600 line-clamp-1">
                            {event.title}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                            <span>{format(new Date(event.start_date), 'HH:mm')} Uhr</span>
                            {event.location && (
                              <>
                                <span>·</span>
                                <span className="truncate">{event.location}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </article>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm py-6 text-center bg-gray-50 rounded-lg">
                  Keine kommenden Events
                </p>
              )}
            </div>

            {/* Vereine */}
            <div>
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                  <Users className="h-4 w-4" style={{ color: siteConfig.primaryColor }} />
                  Vereine
                </h2>
                <Link 
                  href="/vereine" 
                  className="text-xs font-medium hover:underline"
                  style={{ color: siteConfig.primaryColor }}
                >
                  Alle →
                </Link>
              </div>
              
              {allVereine.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {allVereine.map((verein) => (
                    <Link 
                      key={verein.id} 
                      href={`/vereine/${verein.slug}`} 
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-sm"
                    >
                      {verein.logo_url ? (
                        <img
                          src={verein.logo_url}
                          alt={verein.name}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                          style={{ backgroundColor: siteConfig.primaryColor }}
                        >
                          {verein.name.charAt(0)}
                        </div>
                      )}
                      <span className="text-gray-700">{verein.name}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm py-6 text-center bg-gray-50 rounded-lg">
                  Keine Vereine
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
