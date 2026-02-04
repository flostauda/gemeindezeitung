'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TiptapEditor } from '@/components/editor/tiptap-editor'
import { ImageUpload } from '@/components/editor/image-upload'
import { toast } from 'sonner'
import { ArrowLeft, Save, Trash2, X } from 'lucide-react'
import Link from 'next/link'

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[äÄ]/g, 'ae')
    .replace(/[öÖ]/g, 'oe')
    .replace(/[üÜ]/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export default function EditVereinPage() {
  const router = useRouter()
  const params = useParams()
  const vereinId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [address, setAddress] = useState('')
  const [facebook, setFacebook] = useState('')
  const [instagram, setInstagram] = useState('')
  const [youtube, setYoutube] = useState('')
  const [tiktok, setTiktok] = useState('')
  const [whatsapp, setWhatsapp] = useState('')

  useEffect(() => {
    async function loadVerein() {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('vereine')
        .select('*')
        .eq('id', vereinId)
        .single()

      if (error || !data) {
        toast.error('Verein nicht gefunden')
        router.push('/admin/vereine')
        return
      }

      setName(data.name)
      setSlug(data.slug)
      setDescription(data.description ? JSON.stringify(data.description) : '')
      setLogoUrl(data.logo_url || '')
      setContactEmail(data.contact_email || '')
      setContactPhone(data.contact_phone || '')
      setWebsite(data.website || '')
      setAddress(data.address || '')
      setFacebook(data.facebook || '')
      setInstagram(data.instagram || '')
      setYoutube(data.youtube || '')
      setTiktok(data.tiktok || '')
      setWhatsapp(data.whatsapp || '')
      setLoading(false)
    }

    loadVerein()
  }, [vereinId, router])

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error('Bitte geben Sie einen Namen ein')
      return
    }

    setSaving(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('vereine')
      .update({
        name,
        slug: slug || generateSlug(name),
        description: description ? JSON.parse(description) : null,
        logo_url: logoUrl || null,
        contact_email: contactEmail || null,
        contact_phone: contactPhone || null,
        website: website || null,
        address: address || null,
        facebook: facebook || null,
        instagram: instagram || null,
        youtube: youtube || null,
        tiktok: tiktok || null,
        whatsapp: whatsapp || null,
      })
      .eq('id', vereinId)

    if (error) {
      toast.error('Fehler beim Speichern: ' + error.message)
      setSaving(false)
      return
    }

    toast.success('Verein gespeichert')
    router.push('/admin/vereine')
    router.refresh()
  }

  const handleDelete = async () => {
    if (!confirm('Möchten Sie diesen Verein wirklich löschen?')) {
      return
    }

    setSaving(true)
    const supabase = createClient()

    const { error } = await supabase.from('vereine').delete().eq('id', vereinId)

    if (error) {
      toast.error('Fehler beim Löschen: ' + error.message)
      setSaving(false)
      return
    }

    toast.success('Verein gelöscht')
    router.push('/admin/vereine')
    router.refresh()
  }

  if (loading) {
    return <div className="flex items-center justify-center py-12">Laden...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/vereine">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Zurück
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Verein bearbeiten</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Grunddaten</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Vereinsname eingeben..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">URL-Slug</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="vereins-url"
                />
              </div>
              <div className="space-y-2">
                <Label>Beschreibung</Label>
                <TiptapEditor
                  content={description}
                  onChange={setDescription}
                  placeholder="Beschreiben Sie den Verein..."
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
                onClick={handleSubmit}
                disabled={saving}
              >
                <Save className="mr-2 h-4 w-4" />
                Speichern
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
              <CardTitle>Kontakt</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">E-Mail</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="kontakt@verein.de"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">Telefon</Label>
                <Input
                  id="contactPhone"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+49 123 456789"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Straße, PLZ Ort"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Social Media</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="facebook">Facebook</Label>
                <Input
                  id="facebook"
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                  placeholder="https://facebook.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram</Label>
                <Input
                  id="instagram"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="https://instagram.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="youtube">YouTube</Label>
                <Input
                  id="youtube"
                  value={youtube}
                  onChange={(e) => setYoutube(e.target.value)}
                  placeholder="https://youtube.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tiktok">TikTok</Label>
                <Input
                  id="tiktok"
                  value={tiktok}
                  onChange={(e) => setTiktok(e.target.value)}
                  placeholder="https://tiktok.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp</Label>
                <Input
                  id="whatsapp"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+39..."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Logo</CardTitle>
            </CardHeader>
            <CardContent>
              {logoUrl ? (
                <div className="relative">
                  <img 
                    src={logoUrl} 
                    alt="Logo" 
                    className="w-full rounded-lg object-cover aspect-square max-w-[150px] mx-auto"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    onClick={() => setLogoUrl('')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <ImageUpload 
                  onImageSelect={(url) => {
                    setLogoUrl(url)
                    toast.success('Logo hochgeladen')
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
