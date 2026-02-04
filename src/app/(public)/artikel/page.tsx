import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { format, isAfter, subHours } from 'date-fns'
import { de } from 'date-fns/locale'
import { siteConfig } from '@/lib/config'
import type { Post, Category } from '@/lib/supabase/types'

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

export default async function ArtikelPage() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      category:categories(id, name, slug)
    `)
    .eq('is_published', true)
    .order('published_at', { ascending: false })

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  const allPosts = (posts as (Post & { category?: Category })[]) || []
  const allCategories = (categories as Category[]) || []
  
  const featuredPost = allPosts[0]
  const listPosts = allPosts.slice(1)

  return (
    <div className="py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <h1 className="text-2xl font-semibold text-gray-900">Aktuelles</h1>
          <p className="text-gray-500 text-sm mt-1">Alle Neuigkeiten aus {siteConfig.name}</p>
        </div>

        {/* Category Filters */}
        {allCategories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <span 
              className="px-3 py-1 text-sm font-medium border-b-2 cursor-pointer"
              style={{ borderColor: siteConfig.primaryColor, color: siteConfig.primaryColor }}
            >
              Alle
            </span>
            {allCategories.map((cat) => (
              <span
                key={cat.id}
                className="px-3 py-1 text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-300 cursor-pointer transition-colors"
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}

        {allPosts.length > 0 ? (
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
                      {isNew(featuredPost.published_at) && (
                        <>
                          <span className="text-gray-300">·</span>
                          <span className="text-red-500 font-medium">Neu</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-900 group-hover:text-gray-600 transition-colors mb-3 leading-tight">
                      {featuredPost.title}
                    </h2>
                    {featuredPost.excerpt && (
                      <p className="text-gray-600 leading-relaxed line-clamp-2 font-serif">
                        {featuredPost.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                      {featuredPost.author_name && <span>von {featuredPost.author_name}</span>}
                      {featuredPost.author_name && <span>·</span>}
                      <span>{getReadingTime(featuredPost.content)} Min. Lesezeit</span>
                    </div>
                  </article>
                </Link>
              )}

              {/* Article List */}
              <div className="divide-y divide-gray-100">
                {listPosts.map((post) => (
                  <Link key={post.id} href={`/artikel/${post.slug}`} className="group block py-4">
                    <article className="flex gap-4">
                      {/* Square Thumbnail */}
                      <div className="flex-shrink-0">
                        {post.cover_image ? (
                          <div className="w-20 h-20 overflow-hidden rounded">
                            <img
                              src={post.cover_image}
                              alt={post.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div 
                            className="w-20 h-20 rounded flex items-center justify-center"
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
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                          {post.author_name && <span>von {post.author_name}</span>}
                          {post.author_name && <span>·</span>}
                          <span>{getReadingTime(post.content)} Min.</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4 pb-2 border-b border-gray-200">
                  Kategorien
                </h3>
                <div className="space-y-2">
                  {allCategories.map((cat) => (
                    <div 
                      key={cat.id}
                      className="flex items-center justify-between py-2 text-sm text-gray-600 hover:text-gray-900 cursor-pointer"
                    >
                      <span>{cat.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-500">Noch keine Artikel vorhanden.</p>
          </div>
        )}
      </div>
    </div>
  )
}
