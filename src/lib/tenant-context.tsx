'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { Tenant } from '@/lib/supabase/types'

interface TenantContextType {
  tenant: Tenant
}

const TenantContext = createContext<TenantContextType | null>(null)

export function TenantProvider({
  children,
  tenant,
}: {
  children: ReactNode
  tenant: Tenant
}) {
  return (
    <TenantContext.Provider value={{ tenant }}>
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant() {
  const context = useContext(TenantContext)
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return context
}
