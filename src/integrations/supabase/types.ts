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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          password_hash: string | null
          session_version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          password_hash?: string | null
          session_version?: number
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          password_hash?: string | null
          session_version?: number
        }
        Relationships: []
      }
      airports: {
        Row: {
          city: string
          city_pt: string | null
          country: string
          country_code: string
          country_pt: string | null
          iata_code: string
          keywords: string
          latitude: number
          longitude: number
          name: string
          search_text: string | null
          search_text_multi: string | null
          size_rank: number
          time_zone: string
        }
        ComputedFields: never
        Insert: {
          city: string
          city_pt?: string | null
          country: string
          country_code: string
          country_pt?: string | null
          iata_code: string
          keywords?: string
          latitude: number
          longitude: number
          name: string
          search_text?: never
          search_text_multi?: never
          size_rank: number
          time_zone: string
        }
        Update: {
          city?: string
          city_pt?: string | null
          country?: string
          country_code?: string
          country_pt?: string | null
          iata_code?: string
          keywords?: string
          latitude?: number
          longitude?: number
          name?: string
          search_text?: never
          search_text_multi?: never
          size_rank?: number
          time_zone?: string
        }
        Relationships: []
      }
      booked_seats: {
        Row: {
          booking_id: string
          flight_date: string
          flight_id: string
          seat: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          flight_date: string
          flight_id: string
          seat: string
        }
        Update: {
          booking_id?: string
          flight_date?: string
          flight_id?: string
          seat?: string
        }
        Relationships: [
          {
            foreignKeyName: "booked_seats_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booked_seats_flight_id_fkey"
            columns: ["flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          cancelled_at: string | null
          created_at: string
          departure_date: string
          email: string
          first_name: string
          id: string
          last_name: string
          outbound_flight_id: string
          outbound_seats: string[]
          passengers: number
          phone: string
          reference: string
          refund_processed: boolean
          return_date: string | null
          return_flight_id: string | null
          return_seats: string[]
          search_text: string | null
          seat_fee_eur: number
          status: string
          total_price_eur: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          departure_date: string
          email: string
          first_name: string
          id?: string
          last_name: string
          outbound_flight_id: string
          outbound_seats?: string[]
          passengers: number
          phone: string
          reference: string
          refund_processed?: boolean
          return_date?: string | null
          return_flight_id?: string | null
          return_seats?: string[]
          search_text?: never
          seat_fee_eur?: number
          status?: string
          total_price_eur: number
          user_id?: string | null
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          departure_date?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          outbound_flight_id?: string
          outbound_seats?: string[]
          passengers?: number
          phone?: string
          reference?: string
          refund_processed?: boolean
          return_date?: string | null
          return_flight_id?: string | null
          return_seats?: string[]
          search_text?: never
          seat_fee_eur?: number
          status?: string
          total_price_eur?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_outbound_flight_id_fkey"
            columns: ["outbound_flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_return_flight_id_fkey"
            columns: ["return_flight_id"]
            isOneToOne: false
            referencedRelation: "flights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flights: {
        Row: {
          active: boolean
          aircraft: string
          airline: string
          arrival_day_offset: number
          arrival_time: string
          auto: boolean
          created_at: string
          departure_date: string | null
          departure_time: string
          destination_city: string
          destination_code: string
          duration_minutes: number
          flight_number: string
          id: string
          origin_city: string
          origin_code: string
          origin_time_zone: string
          price_eur: number
          stop_cities: string | null
          stops: number
          total_seats: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          aircraft: string
          airline?: string
          arrival_day_offset?: number
          arrival_time: string
          auto?: boolean
          created_at?: string
          departure_date?: string | null
          departure_time: string
          destination_city: string
          destination_code: string
          duration_minutes: number
          flight_number: string
          id?: string
          origin_city: string
          origin_code: string
          origin_time_zone?: string
          price_eur: number
          stop_cities?: string | null
          stops?: number
          total_seats?: number
        }
        Update: {
          active?: boolean
          aircraft?: string
          airline?: string
          arrival_day_offset?: number
          arrival_time?: string
          auto?: boolean
          created_at?: string
          departure_date?: string | null
          departure_time?: string
          destination_city?: string
          destination_code?: string
          duration_minutes?: number
          flight_number?: string
          id?: string
          origin_city?: string
          origin_code?: string
          origin_time_zone?: string
          price_eur?: number
          stop_cities?: string | null
          stops?: number
          total_seats?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          role?: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: []
      }
      sign_in_attempts: {
        Row: {
          attempts: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts: number
          key: string
          window_start?: string
        }
        Update: {
          attempts?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      airport_time_zone: { Args: { _code: string }; Returns: string }
      cancel_booking: {
        Args: { _last_name: string; _reference: string }
        Returns: boolean
      }
      distance_km: { Args: { _from: string; _to: string }; Returns: number }
      ensure_route_flights: {
        Args: { _from: string; _to: string }
        Returns: undefined
      }
      flight_minutes: { Args: { _from: string; _to: string }; Returns: number }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      lookup_booking: {
        Args: { _last_name: string; _reference: string }
        Returns: {
          cancelled_at: string | null
          created_at: string
          departure_date: string
          email: string
          first_name: string
          id: string
          last_name: string
          outbound_flight_id: string
          outbound_seats: string[]
          passengers: number
          phone: string
          reference: string
          refund_processed: boolean
          return_date: string | null
          return_flight_id: string | null
          return_seats: string[]
          search_text: string | null
          seat_fee_eur: number
          status: string
          total_price_eur: number
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      name_key: { Args: { _name: string }; Returns: string }
      search_airports: {
        Args: { _query: string }
        Returns: {
          city: string
          city_pt: string | null
          country: string
          country_code: string
          country_pt: string | null
          iata_code: string
          keywords: string
          latitude: number
          longitude: number
          name: string
          search_text: string | null
          search_text_multi: string | null
          size_rank: number
          time_zone: string
        }[]
        SetofOptions: {
          from: "*"
          to: "airports"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      take_sign_in_attempt: {
        Args: { _key: string; _limit: number; _window: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
