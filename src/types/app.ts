export type TripStatus = 'draft' | 'confirmed' | 'cancelled';

export interface DestinationCostItem {
  id: string;
  destination_id: string;
  label: string;
  type: 'stay' | 'transit' | 'food' | 'activity' | 'passes';
  amount_per_person: number;
}

export interface Destination {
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
  costs?: DestinationCostItem[];
}

export interface TripActivity {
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
}

export interface Trip {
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
  status: TripStatus;
  share_token: string | null;
  created_at?: string;
  destination?: Destination;
  activities?: TripActivity[];
}

export interface RoutePoint {
  x: number;
  y: number;
  label: string;
  elevation_m: number;
  hairpin?: number;
}

export interface DestinationRoute {
  id: string;
  destination_id: string;
  waypoints: RoutePoint[];
  hairpins: number;
  start_elevation: number;
  end_elevation: number;
}

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  home_city: string | null;
}
