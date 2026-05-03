export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      blog_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          created_at: string
          description: string | null
          id: string
          logo: string | null
          name: string
          sort_order: number
          year: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          logo?: string | null
          name: string
          sort_order?: number
          year?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          logo?: string | null
          name?: string
          sort_order?: number
          year?: number | null
        }
        Relationships: []
      }
      comments: {
        Row: {
          body: string
          created_at: string
          email: string
          id: string
          name: string
          post_id: string
          status: string
        }
        Insert: {
          body: string
          created_at?: string
          email: string
          id?: string
          name: string
          post_id: string
          status?: string
        }
        Update: {
          body?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          post_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
          phone: string | null
          subject: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
          phone?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
          phone?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      countries: {
        Row: {
          code: string | null
          id: string
          lat: number | null
          lng: number | null
          name: string
          projects_count: number
        }
        Insert: {
          code?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          name: string
          projects_count?: number
        }
        Update: {
          code?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          name?: string
          projects_count?: number
        }
        Relationships: []
      }
      departments: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      hero_slides: {
        Row: {
          created_at: string
          eyebrow: string | null
          id: string
          image: string
          is_active: boolean
          sort_order: number
          subtitle: string | null
          title: string
        }
        Insert: {
          created_at?: string
          eyebrow?: string | null
          id?: string
          image: string
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title: string
        }
        Update: {
          created_at?: string
          eyebrow?: string | null
          id?: string
          image?: string
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          cover_letter: string | null
          created_at: string
          cv_url: string | null
          email: string
          id: string
          job_id: string
          linkedin: string | null
          name: string
          phone: string | null
          status: string
        }
        Insert: {
          cover_letter?: string | null
          created_at?: string
          cv_url?: string | null
          email: string
          id?: string
          job_id: string
          linkedin?: string | null
          name: string
          phone?: string | null
          status?: string
        }
        Update: {
          cover_letter?: string | null
          created_at?: string
          cv_url?: string | null
          email?: string
          id?: string
          job_id?: string
          linkedin?: string | null
          name?: string
          phone?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          benefits: string | null
          closing_at: string | null
          created_at: string
          department_id: string | null
          description: string | null
          id: string
          is_open: boolean
          location: string | null
          posted_at: string
          requirements: string | null
          slug: string
          title: string
          type: string | null
          updated_at: string
        }
        Insert: {
          benefits?: string | null
          closing_at?: string | null
          created_at?: string
          department_id?: string | null
          description?: string | null
          id?: string
          is_open?: boolean
          location?: string | null
          posted_at?: string
          requirements?: string | null
          slug: string
          title: string
          type?: string | null
          updated_at?: string
        }
        Update: {
          benefits?: string | null
          closing_at?: string | null
          created_at?: string
          department_id?: string | null
          description?: string | null
          id?: string
          is_open?: boolean
          location?: string | null
          posted_at?: string
          requirements?: string | null
          slug?: string
          title?: string
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      media: {
        Row: {
          alt: string | null
          cloudinary_public_id: string | null
          created_at: string
          height: number | null
          id: string
          path: string
          size: number | null
          type: string | null
          uploaded_by: string | null
          url: string
          width: number | null
        }
        Insert: {
          alt?: string | null
          cloudinary_public_id?: string | null
          created_at?: string
          height?: number | null
          id?: string
          path: string
          size?: number | null
          type?: string | null
          uploaded_by?: string | null
          url: string
          width?: number | null
        }
        Update: {
          alt?: string | null
          cloudinary_public_id?: string | null
          created_at?: string
          height?: number | null
          id?: string
          path?: string
          size?: number | null
          type?: string | null
          uploaded_by?: string | null
          url?: string
          width?: number | null
        }
        Relationships: []
      }
      menus: {
        Row: {
          id: string
          items_json: Json
          location: string
          updated_at: string
        }
        Insert: {
          id?: string
          items_json?: Json
          location: string
          updated_at?: string
        }
        Update: {
          id?: string
          items_json?: Json
          location?: string
          updated_at?: string
        }
        Relationships: []
      }
      newsletter_subs: {
        Row: {
          confirmed: boolean
          created_at: string
          email: string
          id: string
        }
        Insert: {
          confirmed?: boolean
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          confirmed?: boolean
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      pages: {
        Row: {
          hero_image: string | null
          id: string
          sections_json: Json
          seo_json: Json
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          hero_image?: string | null
          id?: string
          sections_json?: Json
          seo_json?: Json
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          hero_image?: string | null
          id?: string
          sections_json?: Json
          seo_json?: Json
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      post_tags: {
        Row: {
          post_id: string
          tag_id: string
        }
        Insert: {
          post_id: string
          tag_id: string
        }
        Update: {
          post_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_tags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string | null
          body: string | null
          category_id: string | null
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          is_published: boolean
          published_at: string | null
          seo_json: Json
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body?: string | null
          category_id?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          seo_json?: Json
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string | null
          category_id?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean
          published_at?: string | null
          seo_json?: Json
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image: string | null
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image?: string | null
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      projects: {
        Row: {
          body: string | null
          category_id: string | null
          client: string | null
          cover_image: string | null
          created_at: string
          gallery_json: Json
          id: string
          is_featured: boolean
          is_published: boolean
          location: string | null
          scope: string | null
          seo_json: Json
          services: string | null
          slug: string
          sort_order: number
          status: string | null
          title: string
          updated_at: string
          year: number | null
        }
        Insert: {
          body?: string | null
          category_id?: string | null
          client?: string | null
          cover_image?: string | null
          created_at?: string
          gallery_json?: Json
          id?: string
          is_featured?: boolean
          is_published?: boolean
          location?: string | null
          scope?: string | null
          seo_json?: Json
          services?: string | null
          slug: string
          sort_order?: number
          status?: string | null
          title: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          body?: string | null
          category_id?: string | null
          client?: string | null
          cover_image?: string | null
          created_at?: string
          gallery_json?: Json
          id?: string
          is_featured?: boolean
          is_published?: boolean
          location?: string | null
          scope?: string | null
          seo_json?: Json
          services?: string | null
          slug?: string
          sort_order?: number
          status?: string | null
          title?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "project_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          body: string | null
          created_at: string
          icon: string | null
          id: string
          image: string | null
          is_featured: boolean
          is_published: boolean
          number: string | null
          seo_json: Json
          short_desc: string | null
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          image?: string | null
          is_featured?: boolean
          is_published?: boolean
          number?: string | null
          seo_json?: Json
          short_desc?: string | null
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          image?: string | null
          is_featured?: boolean
          is_published?: boolean
          number?: string | null
          seo_json?: Json
          short_desc?: string | null
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          brand_json: Json
          contact_json: Json
          favicon_url: string | null
          id: number
          integrations_json: Json
          logo_url: string | null
          seo_json: Json
          social_json: Json
          toggles_json: Json
          updated_at: string
        }
        Insert: {
          brand_json?: Json
          contact_json?: Json
          favicon_url?: string | null
          id?: number
          integrations_json?: Json
          logo_url?: string | null
          seo_json?: Json
          social_json?: Json
          toggles_json?: Json
          updated_at?: string
        }
        Update: {
          brand_json?: Json
          contact_json?: Json
          favicon_url?: string | null
          id?: number
          integrations_json?: Json
          logo_url?: string | null
          seo_json?: Json
          social_json?: Json
          toggles_json?: Json
          updated_at?: string
        }
        Relationships: []
      }
      stats: {
        Row: {
          icon: string | null
          id: string
          key: string
          label: string
          sort_order: number
          suffix: string | null
          value: number
        }
        Insert: {
          icon?: string | null
          id?: string
          key: string
          label: string
          sort_order?: number
          suffix?: string | null
          value?: number
        }
        Update: {
          icon?: string | null
          id?: string
          key?: string
          label?: string
          sort_order?: number
          suffix?: string | null
          value?: number
        }
        Relationships: []
      }
      tags: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          bio: string | null
          created_at: string
          id: string
          name: string
          photo: string | null
          position: string | null
          social_json: Json
          sort_order: number
        }
        Insert: {
          bio?: string | null
          created_at?: string
          id?: string
          name: string
          photo?: string | null
          position?: string | null
          social_json?: Json
          sort_order?: number
        }
        Update: {
          bio?: string | null
          created_at?: string
          id?: string
          name?: string
          photo?: string | null
          position?: string | null
          social_json?: Json
          sort_order?: number
        }
        Relationships: []
      }
      timeline_events: {
        Row: {
          description: string | null
          icon: string | null
          id: string
          sort_order: number
          title: string
          year: number
        }
        Insert: {
          description?: string | null
          icon?: string | null
          id?: string
          sort_order?: number
          title: string
          year: number
        }
        Update: {
          description?: string | null
          icon?: string | null
          id?: string
          sort_order?: number
          title?: string
          year?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "editor" | "author"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "editor", "author"],
    },
  },
} as const
