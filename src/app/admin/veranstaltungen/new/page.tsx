'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TiptapEditor } from '@/components/editor/tiptap-editor'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import type { Verein } from '@/lib/supabase/types'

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

export default function NewVeranstaltungPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [vereine, setVereine] = useState<Verein[]>([])
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [vereinId, setVereinId] = useState<string>('')

  useEffect(() => {
    async function loadVereine() {
      const supabase = createClient()
      const { data } = await supabase
        .from('vereine')
        .select('*')
        .order('name', { ascending: true })
      if (data) setVereine(data)
    }
    loadVereine()
  }, [])

  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!slug || slug === generateSlug(title)) {
      setSlug(generateSlug(value))
    }
  }

  const handleSubmit = async (publish: boolean) => {
    if (!title.trim()) {
      toast.error('Bitte geben Sie einen Titel ein')
      return
    }
    if (!startDate) {
      toast.error('Bitte geben Sie ein Startdatum ein')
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

    const { data: profile } = await supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      toast.error('Profil nicht gefunden')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('veranstaltungen').insert({
      title,
      slug: slug || generateSlug(title),
      description: description ? JSON.parse(description) : null,
      cover_image: coverImage || null,
      location: location || null,
      start_date: new Date(startDate).toISOString(),
      end_date: endDate ? new Date(endDate).toISOString() : null,
      verein_id: vereinId || null,
      is_published: publish,
      tenant_id: profile.tenant_id,
    })

    if (error) {
      toast.error('Fehler beim Speichern: ' + error.message)
      setLoading(false)
      return
    }

    toast.success(publish ? 'Veranstaltung veröffentlicht' : 'Entwurf gespeichert')
    router.push('/admin/veranstaltungen')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/veranstaltungen">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Neue Veranstaltung</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Veranstaltungstitel eingeben..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">URL-Slug</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="veranstaltungs-url"
                />
              </div>
              <div className="space-y-2">
                <Label>Beschreibung</Label>
                <TiptapEditor
                  content=""
                  onChange={setDescription}
                  placeholder="Beschreiben Sie die Veranstaltung..."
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
              <CardTitle>Datum & Ort</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Startdatum *</Label>
                <Input
                  id="startDate"
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Enddatum</Label>
                <Input
                  id="endDate"
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Ort</Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Veranstaltungsort"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Zusätzlich</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="verein">Veranstalter (Verein)</Label>
                <Select value={vereinId} onValueChange={setVereinId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Verein auswählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    {vereine.map((verein) => (
                      <SelectItem key={verein.id} value={verein.id}>
                        {verein.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
