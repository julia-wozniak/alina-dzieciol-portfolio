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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      awards: {
        Row: {
          created_at: string
          description_en: string
          description_pl: string
          highlight: boolean
          id: string
          published: boolean
          sort: number
          title_en: string
          title_pl: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_en?: string
          description_pl?: string
          highlight?: boolean
          id?: string
          published?: boolean
          sort?: number
          title_en?: string
          title_pl: string
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          description_en?: string
          description_pl?: string
          highlight?: boolean
          id?: string
          published?: boolean
          sort?: number
          title_en?: string
          title_pl?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          read: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          read?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          read?: boolean
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string
          file_url: string
          id: string
          published: boolean
          title_en: string
          title_pl: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_url: string
          id?: string
          published?: boolean
          title_en?: string
          title_pl: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          file_url?: string
          id?: string
          published?: boolean
          title_en?: string
          title_pl?: string
          updated_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          archived: boolean
          city: string
          country: string
          created_at: string
          description_en: string
          description_pl: string
          event_date: string
          event_time: string
          id: string
          link: string | null
          poster_url: string | null
          published: boolean
          role_en: string
          role_pl: string
          ticket_url: string | null
          title_en: string
          title_pl: string
          updated_at: string
          venue: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          city?: string
          country?: string
          created_at?: string
          description_en?: string
          description_pl?: string
          event_date: string
          event_time?: string
          id?: string
          link?: string | null
          poster_url?: string | null
          published?: boolean
          role_en?: string
          role_pl?: string
          ticket_url?: string | null
          title_en?: string
          title_pl: string
          updated_at?: string
          venue?: string
        }
        Update: {
          archived?: boolean
          city?: string
          country?: string
          created_at?: string
          description_en?: string
          description_pl?: string
          event_date?: string
          event_time?: string
          id?: string
          link?: string | null
          poster_url?: string | null
          published?: boolean
          role_en?: string
          role_pl?: string
          ticket_url?: string | null
          title_en?: string
          title_pl?: string
          updated_at?: string
          venue?: string
        }
        Relationships: []
      }
      gallery: {
        Row: {
          caption_en: string
          caption_pl: string
          category: string
          created_at: string
          credit: string
          id: string
          image_url: string
          published: boolean
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption_en?: string
          caption_pl?: string
          category?: string
          created_at?: string
          credit?: string
          id?: string
          image_url: string
          published?: boolean
          sort?: number
          updated_at?: string
        }
        Update: {
          caption_en?: string
          caption_pl?: string
          category?: string
          created_at?: string
          credit?: string
          id?: string
          image_url?: string
          published?: boolean
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      recordings: {
        Row: {
          created_at: string
          description_en: string
          description_pl: string
          embed_url: string | null
          featured: boolean
          file_url: string | null
          id: string
          kind: string
          performers: string
          published: boolean
          sort: number
          title: string
          updated_at: string
          work_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_en?: string
          description_pl?: string
          embed_url?: string | null
          featured?: boolean
          file_url?: string | null
          id?: string
          kind: string
          performers?: string
          published?: boolean
          sort?: number
          title: string
          updated_at?: string
          work_id?: string | null
        }
        Update: {
          created_at?: string
          description_en?: string
          description_pl?: string
          embed_url?: string | null
          featured?: boolean
          file_url?: string | null
          id?: string
          kind?: string
          performers?: string
          published?: boolean
          sort?: number
          title?: string
          updated_at?: string
          work_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recordings_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          author: string | null
          created_at: string
          id: string
          published: boolean
          published_on: string | null
          quote_en: string | null
          quote_pl: string
          sort: number
          source: string
          title: string | null
          updated_at: string
          url: string | null
          work_id: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          id?: string
          published?: boolean
          published_on?: string | null
          quote_en?: string | null
          quote_pl: string
          sort?: number
          source: string
          title?: string | null
          updated_at?: string
          url?: string | null
          work_id?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          id?: string
          published?: boolean
          published_on?: string | null
          quote_en?: string | null
          quote_pl?: string
          sort?: number
          source?: string
          title?: string | null
          updated_at?: string
          url?: string | null
          work_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          bio_en: string
          bio_image_url: string | null
          bio_pl: string
          contact_email: string | null
          facebook: string | null
          hero_image_url: string | null
          hero_text_en: string
          hero_text_pl: string
          id: number
          instagram: string | null
          intro_en: string
          intro_pl: string
          seo_description_en: string
          seo_description_pl: string
          soundcloud: string | null
          spotify: string | null
          teaching_en: string | null
          teaching_pl: string | null
          updated_at: string
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          bio_en?: string
          bio_image_url?: string | null
          bio_pl?: string
          contact_email?: string | null
          facebook?: string | null
          hero_image_url?: string | null
          hero_text_en?: string
          hero_text_pl?: string
          id?: number
          instagram?: string | null
          intro_en?: string
          intro_pl?: string
          seo_description_en?: string
          seo_description_pl?: string
          soundcloud?: string | null
          spotify?: string | null
          teaching_en?: string | null
          teaching_pl?: string | null
          updated_at?: string
          youtube?: string | null
        }
        Update: {
          bio_en?: string
          bio_image_url?: string | null
          bio_pl?: string
          contact_email?: string | null
          facebook?: string | null
          hero_image_url?: string | null
          hero_text_en?: string
          hero_text_pl?: string
          id?: number
          instagram?: string | null
          intro_en?: string
          intro_pl?: string
          seo_description_en?: string
          seo_description_pl?: string
          soundcloud?: string | null
          spotify?: string | null
          teaching_en?: string | null
          teaching_pl?: string | null
          updated_at?: string
          youtube?: string | null
        }
        Relationships: []
      }
      theatre: {
        Row: {
          audio_url: string | null
          audio2_url: string | null
          created_at: string
          description_en: string | null
          description_pl: string | null
          director: string | null
          id: string
          link: string | null
          poster_url: string | null
          published: boolean
          role_en: string | null
          role_pl: string | null
          sort: number
          title: string
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          audio2_url?: string | null
          created_at?: string
          description_en?: string | null
          description_pl?: string | null
          director?: string | null
          id?: string
          link?: string | null
          poster_url?: string | null
          published?: boolean
          role_en?: string | null
          role_pl?: string | null
          sort?: number
          title: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          audio_url?: string | null
          audio2_url?: string | null
          created_at?: string
          description_en?: string | null
          description_pl?: string | null
          director?: string | null
          id?: string
          link?: string | null
          poster_url?: string | null
          published?: boolean
          role_en?: string | null
          role_pl?: string | null
          sort?: number
          title?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      works: {
        Row: {
          audio_url: string | null
          catalog_only: boolean
          created_at: string
          description_en: string
          description_pl: string
          duration: string | null
          extra_en: string
          extra_pl: string
          featured: boolean
          forces_en: string
          forces_pl: string
          id: string
          image_url: string | null
          kind: string
          performers: string
          premiere_en: string
          premiere_pl: string
          published: boolean
          score_url: string | null
          slug: string
          sort: number
          title: string
          updated_at: string
          video_url: string | null
          year: number | null
          year_label: string | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          catalog_only?: boolean
          created_at?: string
          description_en?: string
          description_pl?: string
          duration?: string | null
          extra_en?: string
          extra_pl?: string
          featured?: boolean
          forces_en?: string
          forces_pl?: string
          id?: string
          image_url?: string | null
          kind?: string
          performers?: string
          premiere_en?: string
          premiere_pl?: string
          published?: boolean
          score_url?: string | null
          slug: string
          sort?: number
          title: string
          updated_at?: string
          video_url?: string | null
          year?: number | null
          year_label?: string | null
        }
        Update: {
          audio_url?: string | null
          catalog_only?: boolean
          created_at?: string
          description_en?: string
          description_pl?: string
          duration?: string | null
          extra_en?: string
          extra_pl?: string
          featured?: boolean
          forces_en?: string
          forces_pl?: string
          id?: string
          image_url?: string | null
          kind?: string
          performers?: string
          premiere_en?: string
          premiere_pl?: string
          published?: boolean
          score_url?: string | null
          slug?: string
          sort?: number
          title?: string
          updated_at?: string
          video_url?: string | null
          year?: number | null
          year_label?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_notify_email: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      set_notify_email: { Args: { _email: string }; Returns: undefined }
      sync_admin_role: { Args: Record<PropertyKey, never>; Returns: undefined }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
