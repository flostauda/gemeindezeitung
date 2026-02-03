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
      tenants: {
        Row: {
          id: string
          name: string
          slug: string
          logo_url: string | null
          primary_color: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          logo_url?: string | null
          primary_color?: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          logo_url?: string | null
          primary_color?: string
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          full_name: string | null
          role: 'admin' | 'editor'
          tenant_id: string
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          role?: 'admin' | 'editor'
          tenant_id: string
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          role?: 'admin' | 'editor'
          tenant_id?: string
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          tenant_id: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          tenant_id: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          tenant_id?: string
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
          category_id: string | null
          tenant_id: string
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
          category_id?: string | null
          tenant_id: string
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
          category_id?: string | null
          tenant_id?: string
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
          tenant_id: string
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
          tenant_id: string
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
          tenant_id?: string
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
          tenant_id: string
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
          tenant_id: string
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
          tenant_id?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Functions: {
      get_user_tenant_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
    }
  }
}

export type Tenant = Database['public']['Tables']['tenants']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Post = Database['public']['Tables']['posts']['Row']
export type Verein = Database['public']['Tables']['vereine']['Row']
export type Veranstaltung = Database['public']['Tables']['veranstaltungen']['Row']
