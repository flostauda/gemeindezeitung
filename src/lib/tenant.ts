import { createClient } from '@/lib/supabase/server'
import { isMockMode } from '@/lib/supabase/mock-client'
import { mockTenants, mockProfiles } from '@/lib/mock-data'
import type { Tenant, Profile } from '@/lib/supabase/types'

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  if (isMockMode()) {
    return mockTenants.find(t => t.slug === slug) || null
  }

  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('slug', slug)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Tenant
}

export async function getCurrentUserProfile(): Promise<Profile | null> {
  if (isMockMode()) {
    return mockProfiles[0] || null
  }

  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return null
  }
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Profile
}

export async function getCurrentUserTenant(): Promise<Tenant | null> {
  if (isMockMode()) {
    const profile = mockProfiles[0]
    if (!profile) return null
    return mockTenants.find(t => t.id === profile.tenant_id) || null
  }

  const supabase = await createClient()
  
  const profile = await getCurrentUserProfile()
  
  if (!profile) {
    return null
  }
  
  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('id', profile.tenant_id)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Tenant
}
