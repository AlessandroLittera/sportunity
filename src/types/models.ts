/**
 * Type definitions based on schema.sql
 * These types represent the database models for SportUnity
 */

export type UserRole = 'participant' | 'organization';

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
  username?: string;
  avatar_url?: string;
  bio?: string;
  phone?: string;
  date_of_birth?: string;
  role: UserRole;
  preferred_sport: string; // Default sport for filtering
  favorite_sports: string[];
  favorite_fields: string[];
  xp: number;
  level: number;
  rating: number;
  games_played: number;
  created_at: string;
}

export interface Field {
  id: string;
  name: string;
  address: string;
  sports_supported: string[];
  capacity: number;
  hourly_rate?: number;
  location: {
    lat: number;
    lng: number;
  };
  contact_email?: string;
  contact_phone?: string;
  has_food: boolean;
  has_bar: boolean;
  has_showers: boolean;
  has_parking: boolean;
  created_by?: string;
  created_at: string;
}

export type GameStatus = 'open' | 'confirmed' | 'closed';

export interface Game {
  id: string;
  sport_type: string;
  field_id?: string;
  field?: Field;
  starts_at: string;
  max_players: number;
  status: GameStatus;
  is_field_prebooked: boolean;
  created_by?: string;
  location?: {
    lat: number;
    lng: number;
  };
  created_at: string;
  participants?: GameParticipant[];
  guests?: GameGuest[];
  current_players?: number;
}

export type PlayerRole = 'portiere' | 'difensore' | 'centrocampista' | 'attaccante';

export interface GameParticipant {
  id: string;
  game_id: string;
  user_id: string;
  user?: User;
  role?: string;
  player_role?: PlayerRole;
  joined_at: string;
}

export interface GameGuest {
  id: string;
  game_id: string;
  first_name: string;
  last_name: string;
  invited_by?: string;
}

export type TournamentType = 'elimination' | 'round-robin';
export type TournamentStatus = 'upcoming' | 'ongoing' | 'finished';

export interface Tournament {
  id: string;
  name: string;
  sport_type: string;
  type: TournamentType;
  max_teams: number;
  price_per_team?: number;
  duration_hours?: number;
  status: TournamentStatus;
  organizer_id?: string;
  created_at: string;
  prizes?: TournamentPrize[];
  teams?: Team[];
}

export interface TournamentPrize {
  id: string;
  tournament_id: string;
  position: number;
  description: string;
}

export interface Team {
  id: string;
  tournament_id: string;
  name: string;
  captain_id?: string;
  is_complete: boolean;
  created_at: string;
  members?: TeamMember[];
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  user?: User;
  player_role?: PlayerRole;
  joined_at: string;
}

export interface Vote {
  id: string;
  game_id: string;
  voter_id: string;
  votee_id: string;
  score: number; // 1-5
  comment?: string;
  created_at: string;
}

export type NotificationType = 'invite' | 'join' | 'game_confirmed' | 'tournament_start' | 'prize';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  entity_id?: string;
  message: string;
  read: boolean;
  created_at: string;
}

// Utility types for API responses
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}
