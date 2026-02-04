export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          role: 'admin' | 'editor'
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          role?: 'admin' | 'editor'
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          role?: 'admin' | 'editor'
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          created_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          title: string
          slug: string
          content: Json | null
          excerpt: string | null
          cover_image: string | null
          is_published: boolean
          published_at: string | null
          author_id: string | null
          author_name: string | null
          category_id: string | null
          verein_id: string | null
          veranstaltung_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          content?: Json | null
          excerpt?: string | null
          cover_image?: string | null
          is_published?: boolean
          published_at?: string | null
          author_id?: string | null
          author_name?: string | null
          category_id?: string | null
          verein_id?: string | null
          veranstaltung_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          content?: Json | null
          excerpt?: string | null
          cover_image?: string | null
          is_published?: boolean
          published_at?: string | null
          author_id?: string | null
          author_name?: string | null
          category_id?: string | null
          verein_id?: string | null
          veranstaltung_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      vereine: {
        Row: {
          id: string
          name: string
          slug: string
          description: Json | null
          logo_url: string | null
          contact_email: string | null
          contact_phone: string | null
          website: string | null
          address: string | null
          facebook: string | null
          instagram: string | null
          youtube: string | null
          tiktok: string | null
          whatsapp: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: Json | null
          logo_url?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          website?: string | null
          address?: string | null
          facebook?: string | null
          instagram?: string | null
          youtube?: string | null
          tiktok?: string | null
          whatsapp?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: Json | null
          logo_url?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          website?: string | null
          address?: string | null
          facebook?: string | null
          instagram?: string | null
          youtube?: string | null
          tiktok?: string | null
          whatsapp?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      veranstaltungen: {
        Row: {
          id: string
          title: string
          slug: string
          description: Json | null
          cover_image: string | null
          location: string | null
          start_date: string
          end_date: string | null
          verein_id: string | null
          is_published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          description?: Json | null
          cover_image?: string | null
          location?: string | null
          start_date: string
          end_date?: string | null
          verein_id?: string | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          description?: Json | null
          cover_image?: string | null
          location?: string | null
          start_date?: string
          end_date?: string | null
          verein_id?: string | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Functions: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Post = Database['public']['Tables']['posts']['Row']
export type Verein = Database['public']['Tables']['vereine']['Row']
export type Veranstaltung = Database['public']['Tables']['veranstaltungen']['Row']
