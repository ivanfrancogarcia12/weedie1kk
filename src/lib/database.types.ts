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
          role: 'admin' | 'operator'
          full_name: string
          created_at: string
        }
        Insert: {
          id: string
          role?: 'admin' | 'operator'
          full_name: string
          created_at?: string
        }
        Update: {
          id?: string
          role?: 'admin' | 'operator'
          full_name?: string
          created_at?: string
        }
      }
      members: {
        Row: {
          id: string
          club_id: string
          full_name: string
          ci: string
          email: string | null
          phone: string | null
          status: 'active' | 'suspended' | 'inactive' | 'blocked'
          registration_date: string
          notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          club_id?: string
          full_name: string
          ci: string
          email?: string | null
          phone?: string | null
          status?: 'active' | 'suspended' | 'inactive' | 'blocked'
          registration_date?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          club_id?: string
          full_name?: string
          ci?: string
          email?: string | null
          phone?: string | null
          status?: 'active' | 'suspended' | 'inactive' | 'blocked'
          registration_date?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
      }
      membership_types: {
        Row: {
          id: string
          name: string
          description: string
          price: number
          duration_months: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          price: number
          duration_months?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          price?: number
          duration_months?: number
          is_active?: boolean
          created_at?: string
        }
      }
      member_memberships: {
        Row: {
          id: string
          member_id: string
          membership_type_id: string
          start_date: string
          end_date: string
          status: 'active' | 'expired' | 'cancelled'
          created_at: string
        }
        Insert: {
          id?: string
          member_id: string
          membership_type_id: string
          start_date?: string
          end_date: string
          status?: 'active' | 'expired' | 'cancelled'
          created_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          membership_type_id?: string
          start_date?: string
          end_date?: string
          status?: 'active' | 'expired' | 'cancelled'
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          member_id: string
          membership_id: string | null
          amount: number
          payment_date: string
          payment_method: 'cash' | 'transfer' | 'other'
          notes: string
          recorded_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          member_id: string
          membership_id?: string | null
          amount: number
          payment_date?: string
          payment_method?: 'cash' | 'transfer' | 'other'
          notes?: string
          recorded_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          membership_id?: string | null
          amount?: number
          payment_date?: string
          payment_method?: 'cash' | 'transfer' | 'other'
          notes?: string
          recorded_by?: string | null
          created_at?: string
        }
      }
      booking_slots: {
        Row: {
          id: string
          day_of_week: number
          start_time: string
          end_time: string
          max_capacity: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          day_of_week: number
          start_time: string
          end_time: string
          max_capacity?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          max_capacity?: number
          is_active?: boolean
          created_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          member_id: string
          slot_id: string
          booking_date: string
          status: 'confirmed' | 'cancelled' | 'completed' | 'no_show'
          attended: boolean
          notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          member_id: string
          slot_id: string
          booking_date: string
          status?: 'confirmed' | 'cancelled' | 'completed' | 'no_show'
          attended?: boolean
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          member_id?: string
          slot_id?: string
          booking_date?: string
          status?: 'confirmed' | 'cancelled' | 'completed' | 'no_show'
          attended?: boolean
          notes?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
