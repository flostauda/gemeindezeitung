import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface ArtikelPageProps {
  params: Promise<{ village_slug: string }>
}

export default async function ArtikelPage({ params }: ArtikelPageProps) {
  const { village_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('tenant_id', tenant.id)
    .eq('is_published', true)
    .order('published_at', { ascending: false })

  return (
    <div className="py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Alle Artikel</h1>

        {posts && posts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link key={post.id} href={`/v/${village_slug}/artikel/${post.slug}`}>
                <Card className="h-full hover:shadow-lg transition-shadow">
                  {post.cover_image && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="text-sm text-gray-500">
                      {post.published_at &&
                        format(new Date(post.published_at), 'dd. MMMM yyyy', {
                          locale: de,
                        })}
                    </div>
                    <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                  </CardHeader>
                  {post.excerpt && (
                    <CardContent>
                      <p className="text-gray-600 line-clamp-3">{post.excerpt}</p>
                    </CardContent>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Noch keine Artikel vorhanden.</p>
        )}
      </div>
    </div>
  )
}
