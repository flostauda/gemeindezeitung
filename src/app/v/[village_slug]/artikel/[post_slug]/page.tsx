import { createClient } from '@/lib/supabase/server'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface ArtikelDetailProps {
  params: Promise<{ village_slug: string; post_slug: string }>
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
        return <p key={index} className="mb-4">{renderInline(n.content)}</p>
      case 'heading':
        const level = (n.attrs?.level as number) || 1
        const headingContent = renderInline(n.content)
        if (level === 1) return <h1 key={index} className="text-3xl font-bold mb-4">{headingContent}</h1>
        if (level === 2) return <h2 key={index} className="text-2xl font-bold mb-4">{headingContent}</h2>
        return <h3 key={index} className="text-xl font-bold mb-4">{headingContent}</h3>
      case 'bulletList':
        return (
          <ul key={index} className="list-disc pl-6 mb-4">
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
          <ol key={index} className="list-decimal pl-6 mb-4">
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
          <blockquote key={index} className="border-l-4 border-gray-300 pl-4 italic mb-4">
            {(n.content || []).map((p, i) => {
              const para = p as { content?: unknown[] }
              return <p key={i}>{renderInline(para.content)}</p>
            })}
          </blockquote>
        )
      default:
        return null
    }
  })
}

export default async function ArtikelDetailPage({ params }: ArtikelDetailProps) {
  const { village_slug, post_slug } = await params
  const tenant = await getTenantBySlug(village_slug)

  if (!tenant) {
    notFound()
  }

  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(full_name)
    `)
    .eq('tenant_id', tenant.id)
    .eq('slug', post_slug)
    .eq('is_published', true)
    .single()

  if (!post) {
    notFound()
  }

  return (
    <div className="py-12">
      <article className="mx-auto max-w-3xl px-4">
        <Link
          href={`/v/${village_slug}/artikel`}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Zurück zu allen Artikeln
        </Link>

        {post.cover_image && (
          <div className="aspect-video overflow-hidden rounded-lg mb-8">
            <img
              src={post.cover_image}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-gray-500">
            {post.published_at && (
              <time>
                {format(new Date(post.published_at), 'dd. MMMM yyyy', {
                  locale: de,
                })}
              </time>
            )}
            {post.author && (
              <>
                <span>•</span>
                <span>{post.author.full_name}</span>
              </>
            )}
          </div>
        </header>

        {post.excerpt && (
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            {post.excerpt}
          </p>
        )}

        <div className="prose prose-lg max-w-none">
          {renderTiptapContent(post.content)}
        </div>
      </article>
    </div>
  )
}
