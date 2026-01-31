-- Add tutorial completion tracking to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS has_completed_tutorial boolean DEFAULT false;