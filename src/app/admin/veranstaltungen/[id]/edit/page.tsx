'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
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
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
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

function formatDateTimeLocal(isoString: string): string {
  const date = new Date(isoString)
  return date.toISOString().slice(0, 16)
}

export default function EditVeranstaltungPage() {
  const router = useRouter()
  const params = useParams()
  const eventId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [vereine, setVereine] = useState<Verein[]>([])
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [vereinId, setVereinId] = useState<string>('')
  const [isPublished, setIsPublished] = useState(false)

  useEffect(() => {
    async function loadData() {
      const supabase = createClient()
      
      const [eventResult, vereineResult] = await Promise.all([
        supabase.from('veranstaltungen').select('*').eq('id', eventId).single(),
        supabase.from('vereine').select('*').order('name', { ascending: true }),
      ])

      if (eventResult.error || !eventResult.data) {
        toast.error('Veranstaltung nicht gefunden')
        router.push('/admin/veranstaltungen')
        return
      }

      const event = eventResult.data
      setTitle(event.title)
      setSlug(event.slug)
      setDescription(event.description ? JSON.stringify(event.description) : '')
      setCoverImage(event.cover_image || '')
      setLocation(event.location || '')
      setStartDate(formatDateTimeLocal(event.start_date))
      setEndDate(event.end_date ? formatDateTimeLocal(event.end_date) : '')
      setVereinId(event.verein_id || '')
      setIsPublished(event.is_published)

      if (vereineResult.data) setVereine(vereineResult.data)
      setLoading(false)
    }

    loadData()
  }, [eventId, router])

  const handleSubmit = async (publish: boolean) => {
    if (!title.trim()) {
      toast.error('Bitte geben Sie einen Titel ein')
      return
    }
    if (!startDate) {
      toast.error('Bitte geben Sie ein Startdatum ein')
      return
    }

    setSaving(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('veranstaltungen')
      .update({
        title,
        slug: slug || generateSlug(title),
        description: description ? JSON.parse(description) : null,
        cover_image: coverImage || null,
        location: location || null,
        start_date: new Date(startDate).toISOString(),
        end_date: endDate ? new Date(endDate).toISOString() : null,
        verein_id: vereinId || null,
        is_published: publish,
      })
      .eq('id', eventId)

    if (error) {
      toast.error('Fehler beim Speichern: ' + error.message)
      setSaving(false)
      return
    }

    toast.success('Veranstaltung gespeichert')
    router.push('/admin/veranstaltungen')
    router.refresh()
  }

  const handleDelete = async () => {
    if (!confirm('Möchten Sie diese Veranstaltung wirklich löschen?')) {
      return
    }

    setSaving(true)
    const supabase = createClient()

    const { error } = await supabase.from('veranstaltungen').delete().eq('id', eventId)

    if (error) {
      toast.error('Fehler beim Löschen: ' + error.message)
      setSaving(false)
      return
    }

    toast.success('Veranstaltung gelöscht')
    router.push('/admin/veranstaltungen')
    router.refresh()
  }

  if (loading) {
    return <div className="flex items-center justify-center py-12">Laden...</div>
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
        <h1 className="text-3xl font-bold text-gray-900">Veranstaltung bearbeiten</h1>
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
                  onChange={(e) => setTitle(e.target.value)}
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
                  content={description}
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
              <CardTitle>Aktionen</CardTitle>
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
