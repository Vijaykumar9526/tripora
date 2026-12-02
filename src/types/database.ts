export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          home_city: string;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          home_city?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          home_city?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      destinations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          district: string;
          tagline: string;
          category: 'Hill Stations' | 'Heritage & Coastal' | 'Wildlife & Nature' | 'Temple Trails';
          image_url: string;
          rating: number;
          review_count: number;
          temp_c: number;
          weather_label: string;
          travel_hours: number;
          days: number;
          nights: number;
          ideal_for: string;
          route: string;
          permits: string;
          food: string;
          tags: string[];
        };
        Insert: Omit<Database['public']['Tables']['destinations']['Row'], 'id'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['destinations']['Row']>;
        Relationships: [];
      };
      destination_costs: {
        Row: {
          id: string;
          destination_id: string;
          label: string;
          type: 'stay' | 'transit' | 'food' | 'activity' | 'passes';
          amount_per_person: number;
        };
        Insert: Omit<Database['public']['Tables']['destination_costs']['Row'], 'id'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['destination_costs']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'destination_costs_destination_id_fkey';
            columns: ['destination_id'];
            referencedRelation: 'destinations';
            referencedColumns: ['id'];
          },
        ];
      };
      trips: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string;
          title: string;
          origin: string;
          start_date: string;
          end_date: string;
          travellers: number;
          crew_type: 'Family' | 'Friends' | 'Solo';
          budget_per_person: number;
          preferences: string[];
          pace: 'Relaxed' | 'Action Packed';
          status: 'draft' | 'confirmed' | 'cancelled';
          share_token: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id: string;
          title: string;
          origin?: string;
          start_date: string;
          end_date: string;
          travellers?: number;
          crew_type?: 'Family' | 'Friends' | 'Solo';
          budget_per_person: number;
          preferences?: string[];
          pace?: 'Relaxed' | 'Action Packed';
          status?: 'draft' | 'confirmed' | 'cancelled';
          share_token?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['trips']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'trips_destination_id_fkey';
            columns: ['destination_id'];
            referencedRelation: 'destinations';
            referencedColumns: ['id'];
          },
        ];
      };
      trip_activities: {
        Row: {
          id: string;
          trip_id: string;
          day_no: number;
          start_time: string;
          duration_min: number;
          title: string;
          description: string;
          category: string;
          cost: number;
          note: string | null;
        };
        Insert: Omit<Database['public']['Tables']['trip_activities']['Row'], 'id'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['trip_activities']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'trip_activities_trip_id_fkey';
            columns: ['trip_id'];
            referencedRelation: 'trips';
            referencedColumns: ['id'];
          },
        ];
      };
      compare_selections: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['compare_selections']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'compare_selections_destination_id_fkey';
            columns: ['destination_id'];
            referencedRelation: 'destinations';
            referencedColumns: ['id'];
          },
        ];
      };
      recently_viewed: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string;
          viewed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id: string;
          viewed_at?: string;
        };
        Update: Partial<Database['public']['Tables']['recently_viewed']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'recently_viewed_destination_id_fkey';
            columns: ['destination_id'];
            referencedRelation: 'destinations';
            referencedColumns: ['id'];
          },
        ];
      };
      routes: {
        Row: {
          id: string;
          destination_id: string;
          waypoints: Json;
          hairpins: number;
          start_elevation: number;
          end_elevation: number;
        };
        Insert: Omit<Database['public']['Tables']['routes']['Row'], 'id'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['routes']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'routes_destination_id_fkey';
            columns: ['destination_id'];
            referencedRelation: 'destinations';
            referencedColumns: ['id'];
          },
        ];
      };
      itinerary_templates: {
        Row: {
          id: string;
          destination_id: string;
          day_no: number;
          start_time: string;
          duration_min: number;
          title: string;
          description: string;
          category: string;
          cost: number;
          note: string | null;
        };
        Insert: Omit<Database['public']['Tables']['itinerary_templates']['Row'], 'id'> & {
          id?: string;
        };
        Update: Partial<Database['public']['Tables']['itinerary_templates']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'itinerary_templates_destination_id_fkey';
            columns: ['destination_id'];
            referencedRelation: 'destinations';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_shared_trip: {
        Args: { p_token: string };
        Returns: Json | null;
      };
      load_sample_data: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
