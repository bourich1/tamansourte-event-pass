-- SQL Schema for Digital Registration Platform
-- Copy and paste this into your Supabase SQL Editor

-- 1. Create registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  school TEXT NOT NULL,
  pass_number BIGINT GENERATED ALWAYS AS IDENTITY,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'verified')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID REFERENCES auth.users(id)
);

-- 2. Enable Row Level Security
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- 3. Create Policies

-- Allow anyone to insert a new registration
CREATE POLICY "Public can create registrations" 
ON registrations FOR INSERT 
WITH CHECK (true);

-- Allow authenticated users (admins) to view all registrations
CREATE POLICY "Admins can view registrations" 
ON registrations FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Allow authenticated users (admins) to update registrations
CREATE POLICY "Admins can update registrations" 
ON registrations FOR UPDATE 
USING (auth.uid() IS NOT NULL);

-- 4. Create a profile table for users (optional but recommended)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  updated_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" 
ON profiles FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" 
ON profiles FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
));
