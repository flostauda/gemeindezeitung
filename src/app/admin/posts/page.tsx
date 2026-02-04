import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit, Eye } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

export default async function PostsPage() {
  const supabase = await createClient()

  const { data: posts, error } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(full_name),
      category:categories(name)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    return <div>Fehler beim Laden der Artikel: {error.message}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Artikel</h1>
          <p className="mt-1 text-gray-600">
            Verwalten Sie Ihre Artikel und Neuigkeiten
          </p>
        </div>
        <Link href="/admin/posts/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Neuer Artikel
          </Button>
        </Link>
      </div>

      {posts && posts.length > 0 ? (
        <div className="grid gap-4">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{post.title}</CardTitle>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>
                        {format(new Date(post.created_at), 'dd. MMMM yyyy', {
                          locale: de,
                        })}
                      </span>
                      {post.author && (
                        <>
                          <span>•</span>
                          <span>{post.author.full_name}</span>
                        </>
                      )}
                      {post.category && (
                        <>
                          <span>•</span>
                          <Badge variant="secondary">{post.category.name}</Badge>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={post.is_published ? 'default' : 'outline'}>
                      {post.is_published ? 'Veröffentlicht' : 'Entwurf'}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {post.excerpt || 'Keine Beschreibung'}
                  </p>
                  <div className="flex gap-2">
                    <Link href={`/admin/posts/${post.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="mr-1 h-4 w-4" />
                        Bearbeiten
                      </Button>
                    </Link>
                    {post.is_published && (
                      <Link href={`/artikel/${post.slug}`} target="_blank">
                        <Button variant="ghost" size="sm">
                          <Eye className="mr-1 h-4 w-4" />
                          Ansehen
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-gray-500">Noch keine Artikel vorhanden</p>
            <Link href="/admin/posts/new" className="mt-4">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Ersten Artikel erstellen
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
