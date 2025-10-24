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
      meditation_sessions: {
        Row: {
          id: string
          name: string | null
          location: string | null
          latitude: number | null
          longitude: number | null
          start_time: string | null
          end_time: string | null
          duration_seconds: number | null
          is_active: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          name?: string | null
          location?: string | null
          latitude?: number | null
          longitude?: number | null
          start_time?: string | null
          end_time?: string | null
          duration_seconds?: number | null
          is_active?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string | null
          location?: string | null
          latitude?: number | null
          longitude?: number | null
          start_time?: string | null
          end_time?: string | null
          duration_seconds?: number | null
          is_active?: boolean | null
          created_at?: string | null
        }
      }
      settings: {
        Row: {
          id: string
          youtube_url: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          youtube_url?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          youtube_url?: string | null
          updated_at?: string | null
        }
      }
    }
  }
}
