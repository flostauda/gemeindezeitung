'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TiptapEditor } from '@/components/editor/tiptap-editor'
import { ImageUpload } from '@/components/editor/image-upload'
import { toast } from 'sonner'
import { ArrowLeft, Save, X } from 'lucide-react'
import Link from 'next/link'
import type { Category, Verein, Veranstaltung } from '@/lib/supabase/types'

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[äÄ]/g, 'ae')
    .replace(/[öÖ]/g, 'oe')
    .replace(/[üÜ]/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 80)
}

export default function NewPostPage() {
  const router = useRouter()
  const imageCallbackRef = useRef<((url: string) => void) | null>(null)
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [vereine, setVereine] = useState<Verein[]>([])
  const [veranstaltungen, setVeranstaltungen] = useState<Veranstaltung[]>([])
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [categoryId, setCategoryId] = useState<string>('')
  const [vereinId, setVereinId] = useState<string>('')
  const [veranstaltungId, setVeranstaltungId] = useState<string>('')
  const [showImageUpload, setShowImageUpload] = useState(false)

  const handleImageUpload = (callback: (url: string) => void) => {
    imageCallbackRef.current = callback
    setShowImageUpload(true)
  }

  useEffect(() => {
    async function loadData() {
      const supabase = createClient()
      const [catsRes, vereineRes, eventsRes] = await Promise.all([
        supabase.from('categories').select('*').order('name', { ascending: true }),
        supabase.from('vereine').select('*').order('name', { ascending: true }),
        supabase.from('veranstaltungen').select('*').order('start_date', { ascending: false }).limit(50),
      ])
      if (catsRes.data) setCategories(catsRes.data)
      if (vereineRes.data) setVereine(vereineRes.data)
      if (eventsRes.data) setVeranstaltungen(eventsRes.data)
    }
    loadData()
  }, [])

  const handleSubmit = async (publish: boolean) => {
    if (!title.trim()) {
      toast.error('Bitte geben Sie einen Titel ein')
      return
    }

    setLoading(true)
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error('Nicht angemeldet')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('posts').insert({
      title,
      slug: generateSlug(title),
      excerpt: excerpt || null,
      content: content ? JSON.parse(content) : null,
      cover_image: coverImage || null,
      author_name: authorName || null,
      category_id: categoryId || null,
      verein_id: vereinId || null,
      veranstaltung_id: veranstaltungId || null,
      is_published: publish,
      published_at: publish ? new Date().toISOString() : null,
      author_id: user.id,
    })

    if (error) {
      toast.error('Fehler beim Speichern: ' + error.message)
      setLoading(false)
      return
    }

    toast.success(publish ? 'Artikel veröffentlicht' : 'Entwurf gespeichert')
    router.push('/admin/posts')
    router.refresh()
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
        <h1 className="text-3xl font-bold text-gray-900">Neuer Artikel</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Inhalt</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Artikeltitel eingeben..."
                  className="text-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="excerpt">Kurzbeschreibung</Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Kurze Zusammenfassung für die Vorschau..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Inhalt</Label>
                <TiptapEditor
                  content=""
                  onChange={setContent}
                  placeholder="Schreiben Sie Ihren Artikel hier..."
                  onImageUpload={handleImageUpload}
                />
              </div>
            </CardContent>
          </Card>

          {/* Image Upload Modal */}
          {showImageUpload && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Bild hochladen</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowImageUpload(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <ImageUpload 
                  onImageSelect={(url) => {
                    if (imageCallbackRef.current) {
                      imageCallbackRef.current(url)
                      imageCallbackRef.current = null
                    }
                    setShowImageUpload(false)
                    toast.success('Bild eingefügt')
                  }}
                />
              </CardContent>
            </Card>
          )}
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
                disabled={loading}
              >
                <Save className="mr-2 h-4 w-4" />
                Veröffentlichen
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleSubmit(false)}
                disabled={loading}
              >
                Als Entwurf speichern
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="authorName">Autor</Label>
                <Input
                  id="authorName"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Name des Autors..."
                />
              </div>
              <div className="space-y-2">
                <Label>Kategorie</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Kategorie wählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verknüpfungen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Verein</Label>
                <Select value={vereinId || 'none'} onValueChange={(v) => setVereinId(v === 'none' ? '' : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Verein wählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Kein Verein</SelectItem>
                    {vereine.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Veranstaltung</Label>
                <Select value={veranstaltungId || 'none'} onValueChange={(v) => setVeranstaltungId(v === 'none' ? '' : v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Veranstaltung wählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Keine Veranstaltung</SelectItem>
                    {veranstaltungen.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Titelbild</CardTitle>
            </CardHeader>
            <CardContent>
              {coverImage ? (
                <div className="relative">
                  <img 
                    src={coverImage} 
                    alt="Titelbild" 
                    className="w-full rounded-lg object-cover aspect-video"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    onClick={() => setCoverImage('')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <ImageUpload 
                  onImageSelect={(url) => {
                    setCoverImage(url)
                    toast.success('Titelbild gesetzt')
                  }}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
