-- Migration: Add provider column to menu_items
ALTER TABLE public.menu_items
ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT '';
