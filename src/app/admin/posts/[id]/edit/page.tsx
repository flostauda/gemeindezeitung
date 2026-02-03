'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TiptapEditor } from '@/components/editor/tiptap-editor'
import { toast } from 'sonner'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import Link from 'next/link'

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[äÄ]/g, 'ae')
    .replace(/[öÖ]/g, 'oe')
    .replace(/[üÜ]/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export default function EditPostPage() {
  const router = useRouter()
  const params = useParams()
  const postId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [isPublished, setIsPublished] = useState(false)

  useEffect(() => {
    async function loadPost() {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .single()

      if (error || !data) {
        toast.error('Artikel nicht gefunden')
        router.push('/admin/posts')
        return
      }

      setTitle(data.title)
      setSlug(data.slug)
      setExcerpt(data.excerpt || '')
      setContent(data.content ? JSON.stringify(data.content) : '')
      setCoverImage(data.cover_image || '')
      setIsPublished(data.is_published)
      setLoading(false)
    }

    loadPost()
  }, [postId, router])

  const handleSubmit = async (publish: boolean) => {
    if (!title.trim()) {
      toast.error('Bitte geben Sie einen Titel ein')
      return
    }

    setSaving(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('posts')
      .update({
        title,
        slug: slug || generateSlug(title),
        excerpt: excerpt || null,
        content: content ? JSON.parse(content) : null,
        cover_image: coverImage || null,
        is_published: publish,
        published_at: publish && !isPublished ? new Date().toISOString() : undefined,
      })
      .eq('id', postId)

    if (error) {
      toast.error('Fehler beim Speichern: ' + error.message)
      setSaving(false)
      return
    }

    toast.success('Artikel gespeichert')
    router.push('/admin/posts')
    router.refresh()
  }

  const handleDelete = async () => {
    if (!confirm('Möchten Sie diesen Artikel wirklich löschen?')) {
      return
    }

    setSaving(true)
    const supabase = createClient()

    const { error } = await supabase.from('posts').delete().eq('id', postId)

    if (error) {
      toast.error('Fehler beim Löschen: ' + error.message)
      setSaving(false)
      return
    }

    toast.success('Artikel gelöscht')
    router.push('/admin/posts')
    router.refresh()
  }

  if (loading) {
    return <div className="flex items-center justify-center py-12">Laden...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/posts">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Artikel bearbeiten</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Inhalt</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Artikeltitel eingeben..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">URL-Slug</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="artikel-url"
                />
              </div>
              <div className="space-y-2">
                <Label>Inhalt</Label>
                <TiptapEditor
                  content={content}
                  onChange={setContent}
                  placeholder="Schreiben Sie Ihren Artikel hier..."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Veröffentlichung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full"
                onClick={() => handleSubmit(true)}
                disabled={saving}
              >
                <Save className="mr-2 h-4 w-4" />
                {isPublished ? 'Aktualisieren' : 'Veröffentlichen'}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleSubmit(false)}
                disabled={saving}
              >
                Als Entwurf speichern
              </Button>
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleDelete}
                disabled={saving}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Löschen
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="excerpt">Kurzbeschreibung</Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Kurze Zusammenfassung des Artikels..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="coverImage">Titelbild URL</Label>
                <Input
                  id="coverImage"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
