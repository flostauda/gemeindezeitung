export const siteConfig = {
  name: 'Sexten',
  tagline: 'Gemeindezeitung',
  primaryColor: '#1e3a5f',
  accentColor: '#d4a853',
  backgroundColor: '#fafaf9',
  textColor: '#1c1917',
  description: 'Neuigkeiten, Veranstaltungen und Vereine aus Sexten',
  contact: {
    address: '39030 Sexten, Südtirol',
    phone: '+39 0474 710 310',
    email: 'info@sexten.it',
  },
  social: {
    facebook: '',
    instagram: '',
  },
  quickLinks: [] as { name: string; url: string }[],
}

export type SiteConfig = typeof siteConfig
