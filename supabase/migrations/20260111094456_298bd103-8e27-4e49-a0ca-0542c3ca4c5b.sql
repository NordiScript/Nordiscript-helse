-- Add content column to support_tickets table for storing initial email body
ALTER TABLE public.support_tickets
ADD COLUMN content text;