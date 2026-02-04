import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Clock, Share2, Mail, MessageCircle, Copy } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { siteConfig } from '@/lib/config'
import type { Post, Category, Verein, Veranstaltung } from '@/lib/supabase/types'

interface ArtikelDetailProps {
  params: Promise<{ slug: string }>
}

function getReadingTime(content: unknown): number {
  if (!content) return 1
  const text = JSON.stringify(content)
  const words = text.split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

function renderTiptapContent(content: unknown): React.ReactNode {
  if (!content || typeof content !== 'object') return null
  
  const doc = content as { type?: string; content?: unknown[] }
  if (doc.type !== 'doc' || !Array.isArray(doc.content)) return null

  return doc.content.map((node, index) => {
    const n = node as { type?: string; content?: unknown[]; attrs?: Record<string, unknown> }
    
    const renderInline = (children: unknown[] | undefined) => {
      if (!children) return null
      return children.map((child, i) => {
        const c = child as { type?: string; text?: string; marks?: { type: string }[] }
        if (c.type === 'text') {
          let text: React.ReactNode = c.text
          if (c.marks) {
            c.marks.forEach((mark) => {
              if (mark.type === 'bold') text = <strong key={i}>{text}</strong>
              if (mark.type === 'italic') text = <em key={i}>{text}</em>
            })
          }
          return <span key={i}>{text}</span>
        }
        return null
      })
    }

    switch (n.type) {
      case 'paragraph':
        return <p key={index} className="mb-5 text-stone-700 leading-relaxed">{renderInline(n.content)}</p>
      case 'heading':
        const level = (n.attrs?.level as number) || 1
        const headingContent = renderInline(n.content)
        if (level === 1) return <h1 key={index} className="text-3xl font-bold mb-4 mt-8 text-stone-900">{headingContent}</h1>
        if (level === 2) return <h2 key={index} className="text-2xl font-bold mb-4 mt-8 text-stone-900">{headingContent}</h2>
        return <h3 key={index} className="text-xl font-bold mb-3 mt-6 text-stone-900">{headingContent}</h3>
      case 'bulletList':
        return (
          <ul key={index} className="list-disc pl-6 mb-5 space-y-2 text-stone-700">
            {(n.content || []).map((item, i) => {
              const li = item as { content?: unknown[] }
              return (
                <li key={i}>
                  {(li.content || []).map((p, j) => {
                    const para = p as { content?: unknown[] }
                    return <span key={j}>{renderInline(para.content)}</span>
                  })}
                </li>
              )
            })}
          </ul>
        )
      case 'orderedList':
        return (
          <ol key={index} className="list-decimal pl-6 mb-5 space-y-2 text-stone-700">
            {(n.content || []).map((item, i) => {
              const li = item as { content?: unknown[] }
              return (
                <li key={i}>
                  {(li.content || []).map((p, j) => {
                    const para = p as { content?: unknown[] }
                    return <span key={j}>{renderInline(para.content)}</span>
                  })}
                </li>
              )
            })}
          </ol>
        )
      case 'blockquote':
        return (
          <blockquote key={index} className="border-l-4 pl-5 my-6 italic text-stone-600" style={{ borderColor: siteConfig.accentColor }}>
            {(n.content || []).map((p, i) => {
              const para = p as { content?: unknown[] }
              return <p key={i}>{renderInline(para.content)}</p>
            })}
          </blockquote>
        )
      case 'image':
        return (
          <figure key={index} className="my-8">
            <img 
              src={n.attrs?.src as string} 
              alt={n.attrs?.alt as string || ''} 
              className="rounded-lg w-full"
            />
            {n.attrs?.title && (
              <figcaption className="text-sm text-stone-500 mt-2 text-center italic">
                {String(n.attrs.title)}
              </figcaption>
            )}
          </figure>
        )
      case 'figure':
        return (
          <figure key={index} className="my-8">
            <img 
              src={n.attrs?.src as string} 
              alt={n.attrs?.alt as string || ''} 
              className="rounded-lg w-full"
            />
            {n.attrs?.caption && (
              <figcaption className="text-sm text-stone-500 mt-2 text-center italic">
                {String(n.attrs.caption)}
              </figcaption>
            )}
          </figure>
        )
      default:
        return null
    }
  })
}

export default async function ArtikelDetailPage({ params }: ArtikelDetailProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(full_name),
      category:categories(id, name, slug),
      verein:vereine(id, name, slug),
      veranstaltung:veranstaltungen(id, title, slug)
    `)
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (!post) {
    notFound()
  }

  const { data: relatedPosts } = await supabase
    .from('posts')
    .select('id, title, slug, cover_image, published_at, author_name')
    .eq('is_published', true)
    .neq('id', post.id)
    .order('published_at', { ascending: false })
    .limit(4)

  const readingTime = getReadingTime(post.content)
  const postWithRelations = post as Post & { category?: Category; verein?: Verein; veranstaltung?: Veranstaltung }

  return (
    <div className="py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Back link */}
        <Link
          href="/artikel"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Alle Artikel
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <article className="lg:col-span-2">
            {/* Cover image */}
            {post.cover_image && (
              <div className="aspect-[2/1] overflow-hidden rounded mb-6">
                <img
                  src={post.cover_image}
                  alt={post.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {/* Header */}
            <header className="mb-6">
              <div className="flex items-center gap-2 mb-3 text-xs">
                {postWithRelations.category && (
                  <span 
                    className="font-medium uppercase tracking-wide"
                    style={{ color: siteConfig.primaryColor }}
                  >
                    {postWithRelations.category.name}
                  </span>
                )}
                {postWithRelations.category && <span className="text-gray-300">·</span>}
                {post.published_at && (
                  <span className="text-gray-500">
                    {format(new Date(post.published_at), 'dd. MMMM yyyy', { locale: de })}
                  </span>
                )}
              </div>
              
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-4 leading-tight">
                {post.title}
              </h1>
              
              {(post.author_name || post.author) && (
                <p className="text-sm text-gray-600">
                  Von <span className="font-medium text-gray-900">{post.author_name || post.author?.full_name}</span>
                </p>
              )}
            </header>

            {/* Excerpt */}
            {post.excerpt && (
              <p className="text-lg text-gray-600 mb-6 leading-relaxed font-serif border-l-3 pl-4" style={{ borderLeftWidth: '3px', borderColor: siteConfig.primaryColor }}>
                {post.excerpt}
              </p>
            )}

            {/* Content - Serif font */}
            <div className="prose-article">
              {renderTiptapContent(post.content)}
            </div>

            {/* Share buttons */}
            <div className="mt-10 pt-6 border-t border-gray-200">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Teilen</p>
              <div className="flex gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-1.5 rounded bg-green-500 text-white text-sm hover:bg-green-600 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(post.excerpt || '')}`}
                  className="flex items-center gap-2 px-3 py-1.5 rounded bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  E-Mail
                </a>
                <button
                  className="flex items-center gap-2 px-3 py-1.5 rounded bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition-colors"
                  title="Link kopieren"
                >
                  <Copy className="h-4 w-4" />
                  Link
                </button>
              </div>
            </div>
          </article>

          {/* Sidebar - Metadata Card */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Metadata Card */}
              <div className="bg-gray-50 rounded-lg p-5">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Artikel-Info</h3>
                <dl className="space-y-3 text-sm">
                  {post.published_at && (
                    <div className="flex items-start gap-3">
                      <dt className="text-gray-400 w-20 flex-shrink-0">Datum</dt>
                      <dd className="text-gray-900">{format(new Date(post.published_at), 'dd. MMM yyyy', { locale: de })}</dd>
                    </div>
                  )}
                  {(post.author_name || post.author) && (
                    <div className="flex items-start gap-3">
                      <dt className="text-gray-400 w-20 flex-shrink-0">Autor</dt>
                      <dd className="text-gray-900">{post.author_name || post.author?.full_name}</dd>
                    </div>
                  )}
                  {postWithRelations.category && (
                    <div className="flex items-start gap-3">
                      <dt className="text-gray-400 w-20 flex-shrink-0">Kategorie</dt>
                      <dd className="text-gray-900">{postWithRelations.category.name}</dd>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <dt className="text-gray-400 w-20 flex-shrink-0">Lesezeit</dt>
                    <dd className="text-gray-900">{readingTime} Min.</dd>
                  </div>
                </dl>
              </div>

              {/* Linked Verein or Veranstaltung */}
              {(postWithRelations.verein || postWithRelations.veranstaltung) && (
                <div className="bg-gray-50 rounded-lg p-5">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Verknüpft mit</h3>
                  <div className="space-y-2">
                    {postWithRelations.verein && (
                      <Link 
                        href={`/vereine/${postWithRelations.verein.slug}`}
                        className="flex items-center gap-2 p-2 rounded bg-white hover:bg-gray-100 transition-colors text-sm"
                      >
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: siteConfig.primaryColor }} />
                        <span className="text-gray-900">{postWithRelations.verein.name}</span>
                      </Link>
                    )}
                    {postWithRelations.veranstaltung && (
                      <Link 
                        href={`/veranstaltungen/${postWithRelations.veranstaltung.slug}`}
                        className="flex items-center gap-2 p-2 rounded bg-white hover:bg-gray-100 transition-colors text-sm"
                      >
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: siteConfig.accentColor }} />
                        <span className="text-gray-900">{postWithRelations.veranstaltung.title}</span>
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {/* Related Articles */}
              {relatedPosts && relatedPosts.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Weitere Artikel</h3>
                  <div className="space-y-3">
                    {(relatedPosts as Post[]).map((related) => (
                      <Link key={related.id} href={`/artikel/${related.slug}`} className="group block">
                        <article className="flex gap-3">
                          {related.cover_image ? (
                            <div className="w-16 h-16 overflow-hidden rounded flex-shrink-0">
                              <img
                                src={related.cover_image}
                                alt={related.title}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <div 
                              className="w-16 h-16 rounded flex items-center justify-center flex-shrink-0"
                              style={{ backgroundColor: `${siteConfig.primaryColor}10` }}
                            >
                              <span className="text-lg font-bold" style={{ color: siteConfig.primaryColor, opacity: 0.3 }}>S</span>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 group-hover:text-gray-600 line-clamp-2 leading-snug">
                              {related.title}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {related.published_at && format(new Date(related.published_at), 'dd. MMM', { locale: de })}
                            </p>
                          </div>
                        </article>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
