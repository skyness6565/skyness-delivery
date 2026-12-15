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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      shipments: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string | null
          current_location: string
          declared_value: number | null
          delivery_days: number | null
          destination: string
          estimated_delivery: string | null
          id: string
          origin: string
          progress: number
          receiver_address: string | null
          receiver_country: string | null
          receiver_email: string | null
          receiver_name: string | null
          sender_address: string | null
          sender_country: string | null
          sender_email: string | null
          sender_name: string | null
          service: string
          shipment_date: string | null
          shipping_fee: number | null
          status: string
          tracking_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string | null
          current_location: string
          declared_value?: number | null
          delivery_days?: number | null
          destination: string
          estimated_delivery?: string | null
          id?: string
          origin: string
          progress?: number
          receiver_address?: string | null
          receiver_country?: string | null
          receiver_email?: string | null
          receiver_name?: string | null
          sender_address?: string | null
          sender_country?: string | null
          sender_email?: string | null
          sender_name?: string | null
          service: string
          shipment_date?: string | null
          shipping_fee?: number | null
          status: string
          tracking_number: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string | null
          current_location?: string
          declared_value?: number | null
          delivery_days?: number | null
          destination?: string
          estimated_delivery?: string | null
          id?: string
          origin?: string
          progress?: number
          receiver_address?: string | null
          receiver_country?: string | null
          receiver_email?: string | null
          receiver_name?: string | null
          sender_address?: string | null
          sender_country?: string | null
          sender_email?: string | null
          sender_name?: string | null
          service?: string
          shipment_date?: string | null
          shipping_fee?: number | null
          status?: string
          tracking_number?: string
          updated_at?: string
        }
        Relationships: []
      }
      tracking_events: {
        Row: {
          description: string
          id: string
          location: string
          occurred_at: string
          shipment_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: string
          location: string
          occurred_at: string
          shipment_id: string
          status: string
        }
        Update: {
          description?: string
          id?: string
          location?: string
          occurred_at?: string
          shipment_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracking_events_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_shipment: {
        Args: {
          _currency: string
          _declared_value: number
          _delivery_days: number
          _receiver_address: string
          _receiver_country: string
          _receiver_email: string
          _receiver_name: string
          _sender_address: string
          _sender_country: string
          _sender_email: string
          _sender_name: string
          _service: string
          _shipment_date: string
          _shipping_fee: number
        }
        Returns: string
      }
      delete_shipment: { Args: { _tracking_number: string }; Returns: boolean }
      get_shipment_tracking: {
        Args: { _tracking_number: string }
        Returns: {
          currency: string
          current_location: string
          declared_value: number
          delivery_days: number
          destination: string
          estimated_delivery: string
          events: Json
          origin: string
          progress: number
          receiver_address: string
          receiver_country: string
          receiver_email: string
          receiver_name: string
          sender_address: string
          sender_country: string
          sender_email: string
          sender_name: string
          service: string
          shipment_date: string
          shipping_fee: number
          status: string
          tracking_number: string
          updated_at: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      track_shipment: {
        Args: { _tracking_number: string }
        Returns: {
          current_location: string
          destination: string
          estimated_delivery: string
          events: Json
          origin: string
          progress: number
          service: string
          status: string
          tracking_number: string
          updated_at: string
        }[]
      }
      update_shipment_status: {
        Args: { _status: string; _tracking_number: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
