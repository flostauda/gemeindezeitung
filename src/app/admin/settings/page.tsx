'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Save } from 'lucide-react'
import type { Tenant } from '@/lib/supabase/types'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [name, setName] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [primaryColor, setPrimaryColor] = useState('#3b82f6')

  useEffect(() => {
    async function loadTenant() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single()

      if (!profile) return

      const { data: tenantData } = await supabase
        .from('tenants')
        .select('*')
        .eq('id', profile.tenant_id)
        .single()

      if (tenantData) {
        setTenant(tenantData)
        setName(tenantData.name)
        setLogoUrl(tenantData.logo_url || '')
        setPrimaryColor(tenantData.primary_color || '#3b82f6')
      }
      setLoading(false)
    }

    loadTenant()
  }, [])

  const handleSubmit = async () => {
    if (!tenant) return

    setSaving(true)
    const supabase = createClient()

    const { error } = await supabase
      .from('tenants')
      .update({
        name,
        logo_url: logoUrl || null,
        primary_color: primaryColor,
      })
      .eq('id', tenant.id)

    if (error) {
      toast.error('Fehler beim Speichern: ' + error.message)
      setSaving(false)
      return
    }

    toast.success('Einstellungen gespeichert')
    setSaving(false)
  }

  if (loading) {
    return <div className="flex items-center justify-center py-12">Laden...</div>
  }

  if (!tenant) {
    return <div>Keine Gemeinde gefunden</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Einstellungen</h1>
        <p className="mt-1 text-gray-600">
          Verwalten Sie die Einstellungen Ihrer Gemeinde
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Allgemein</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Gemeindename</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name der Gemeinde"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">URL-Slug</Label>
              <Input
                id="slug"
                value={tenant.slug}
                disabled
                className="bg-gray-50"
              />
              <p className="text-xs text-gray-500">
                Öffentliche URL: /v/{tenant.slug}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Erscheinungsbild</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://..."
              />
              {logoUrl && (
                <div className="mt-2">
                  <img
                    src={logoUrl}
                    alt="Logo Vorschau"
                    className="h-16 w-16 object-contain rounded"
                  />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryColor">Primärfarbe</Label>
              <div className="flex gap-2">
                <Input
                  id="primaryColor"
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-16 h-10 p-1"
                />
                <Input
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  placeholder="#3b82f6"
                  className="flex-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSubmit} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          Speichern
        </Button>
      </div>
    </div>
  )
}
