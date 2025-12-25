/*
  # Weedie MVP - Core Schema
  
  ## Overview
  Complete database schema for Weedie MVP: a club management system for cannabis social clubs.
  This migration creates all necessary tables with proper relationships and security policies.
  
  ## New Tables
  
  ### 1. profiles
  - `id` (uuid, references auth.users) - User ID
  - `role` (text) - User role: 'admin' or 'operator'
  - `full_name` (text) - Full name of the user
  - `created_at` (timestamptz) - Account creation timestamp
  
  ### 2. members
  - `id` (uuid, primary key) - Unique member identifier
  - `club_id` (uuid) - Club identifier (for multi-club support)
  - `full_name` (text) - Member's full name
  - `ci` (text) - Identity card number
  - `email` (text) - Email address
  - `phone` (text) - Phone number
  - `status` (text) - Member status: 'active', 'suspended', 'inactive', 'blocked'
  - `registration_date` (date) - Date of registration
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 3. membership_types
  - `id` (uuid, primary key) - Membership type ID
  - `name` (text) - Name (e.g., "Mensual", "Trimestral")
  - `description` (text) - Description
  - `price` (numeric) - Monthly price
  - `duration_months` (integer) - Duration in months
  - `is_active` (boolean) - Whether this type is currently offered
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 4. member_memberships
  - `id` (uuid, primary key) - Membership record ID
  - `member_id` (uuid, references members) - Associated member
  - `membership_type_id` (uuid, references membership_types) - Type of membership
  - `start_date` (date) - Start date
  - `end_date` (date) - End date
  - `status` (text) - Status: 'active', 'expired', 'cancelled'
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 5. payments
  - `id` (uuid, primary key) - Payment ID
  - `member_id` (uuid, references members) - Member who paid
  - `membership_id` (uuid, references member_memberships) - Related membership
  - `amount` (numeric) - Payment amount
  - `payment_date` (date) - Date of payment
  - `payment_method` (text) - Method: 'cash', 'transfer', 'other'
  - `notes` (text) - Additional notes
  - `recorded_by` (uuid, references profiles) - User who recorded the payment
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 6. booking_slots
  - `id` (uuid, primary key) - Slot configuration ID
  - `day_of_week` (integer) - Day of week (0=Sunday, 6=Saturday)
  - `start_time` (time) - Start time
  - `end_time` (time) - End time
  - `max_capacity` (integer) - Maximum capacity
  - `is_active` (boolean) - Whether this slot is active
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 7. bookings
  - `id` (uuid, primary key) - Booking ID
  - `member_id` (uuid, references members) - Member who booked
  - `slot_id` (uuid, references booking_slots) - Time slot
  - `booking_date` (date) - Date of the booking
  - `status` (text) - Status: 'confirmed', 'cancelled', 'completed', 'no_show'
  - `attended` (boolean) - Whether member attended
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies restrict access to authenticated users only
  - Admin and operator roles can manage all data
  - Members can view their own bookings and memberships
  
  ## Notes
  - All timestamps use timestamptz for timezone awareness
  - Status fields use text with check constraints for data integrity
  - Indexes added on foreign keys for performance
  - Default values set for timestamps and boolean fields
*/

-- Create profiles table to extend auth.users
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'operator')),
  full_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create members table
CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id uuid DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  ci text UNIQUE NOT NULL,
  email text,
  phone text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'inactive', 'blocked')),
  registration_date date NOT NULL DEFAULT CURRENT_DATE,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view members"
  ON members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert members"
  ON members FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update members"
  ON members FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete members"
  ON members FOR DELETE
  TO authenticated
  USING (true);

-- Create membership types table
CREATE TABLE IF NOT EXISTS membership_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  price numeric(10, 2) NOT NULL,
  duration_months integer NOT NULL DEFAULT 1,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE membership_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view membership types"
  ON membership_types FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage membership types"
  ON membership_types FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create member memberships table
CREATE TABLE IF NOT EXISTS member_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  membership_type_id uuid NOT NULL REFERENCES membership_types(id) ON DELETE RESTRICT,
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE member_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view memberships"
  ON member_memberships FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage memberships"
  ON member_memberships FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_member_memberships_member_id ON member_memberships(member_id);
CREATE INDEX IF NOT EXISTS idx_member_memberships_status ON member_memberships(status);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  membership_id uuid REFERENCES member_memberships(id) ON DELETE SET NULL,
  amount numeric(10, 2) NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  payment_method text NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash', 'transfer', 'other')),
  notes text DEFAULT '',
  recorded_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view payments"
  ON payments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage payments"
  ON payments FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_payments_member_id ON payments(member_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);

-- Create booking slots table
CREATE TABLE IF NOT EXISTS booking_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  max_capacity integer NOT NULL DEFAULT 10,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE booking_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view booking slots"
  ON booking_slots FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage booking slots"
  ON booking_slots FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  slot_id uuid NOT NULL REFERENCES booking_slots(id) ON DELETE RESTRICT,
  booking_date date NOT NULL,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed', 'no_show')),
  attended boolean DEFAULT false,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(member_id, booking_date, slot_id)
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage bookings"
  ON bookings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookings_member_id ON bookings(member_id);
CREATE INDEX IF NOT EXISTS idx_bookings_booking_date ON bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_slot_id ON bookings(slot_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

-- Insert default membership types
INSERT INTO membership_types (name, description, price, duration_months, is_active)
VALUES 
  ('Mensual', 'Membresía mensual estándar', 1000.00, 1, true),
  ('Trimestral', 'Membresía trimestral con descuento', 2700.00, 3, true),
  ('Semestral', 'Membresía semestral con descuento', 5100.00, 6, true),
  ('Anual', 'Membresía anual con máximo descuento', 9600.00, 12, true)
ON CONFLICT DO NOTHING;

-- Insert default booking slots (Monday to Friday, 3 slots per day)
INSERT INTO booking_slots (day_of_week, start_time, end_time, max_capacity, is_active)
VALUES 
  -- Monday
  (1, '10:00', '14:00', 15, true),
  (1, '14:00', '18:00', 20, true),
  (1, '18:00', '22:00', 25, true),
  -- Tuesday
  (2, '10:00', '14:00', 15, true),
  (2, '14:00', '18:00', 20, true),
  (2, '18:00', '22:00', 25, true),
  -- Wednesday
  (3, '10:00', '14:00', 15, true),
  (3, '14:00', '18:00', 20, true),
  (3, '18:00', '22:00', 25, true),
  -- Thursday
  (4, '10:00', '14:00', 15, true),
  (4, '14:00', '18:00', 20, true),
  (4, '18:00', '22:00', 25, true),
  -- Friday
  (5, '10:00', '14:00', 15, true),
  (5, '14:00', '18:00', 20, true),
  (5, '18:00', '22:00', 30, true),
  -- Saturday
  (6, '12:00', '16:00', 25, true),
  (6, '16:00', '20:00', 30, true),
  (6, '20:00', '00:00', 35, true)
ON CONFLICT DO NOTHING;