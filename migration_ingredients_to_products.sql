-- Migration: Unify Ingredients into Menu Items

-- 1. Add new columns to menu_items
ALTER TABLE public.menu_items 
ADD COLUMN IF NOT EXISTS is_ingredient BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS unit TEXT DEFAULT 'unidad',
ADD COLUMN IF NOT EXISTS stock_min NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS cost_per_unit NUMERIC DEFAULT 0;

-- 2. Migrate existing ingredients to menu_items
-- We create a placeholder category for migrated ingredients.
-- NOTE: If 'cat-ingredients-migration' is not a valid UUID, this might fail if category_id has a FK constraint.
-- Ideally, you should create a category first or use an existing one.
-- For safety, we will try to insert a category if possible, or you should manually set a valid category_id.
-- Assuming category_id is a UUID. If you don't have a valid UUID, you might need to look one up.
-- Here we use a subquery to get the first available category or NULL if allowed.

INSERT INTO public.menu_items (
    id, 
    restaurant_id, 
    category_id, 
    nombre, 
    descripcion, 
    precio_base, 
    coste, 
    img_url, 
    disponible, 
    stock_actual, 
    is_ingredient, 
    unit, 
    stock_min,
    permite_venta_sin_stock
)
SELECT 
    id, -- Keep same ID to preserve logical links in 'receta' JSON
    restaurant_id,
    (SELECT id FROM public.categories WHERE restaurant_id = ingredients.restaurant_id LIMIT 1), -- Use first available category
    nombre,
    'Ingrediente migrado',
    0, -- Selling price 0
    coste_unitario,
    '',
    FALSE, -- Not for sale directly by default
    stock_actual,
    TRUE,
    unidad,
    stock_minimo,
    FALSE
FROM public.ingredients;

-- 3. Update 'receta' references?
-- Since 'receta' is likely a JSONB column storing { ingredient_id: "uuid", ... }, 
-- and we preserved the UUIDs when migrating from 'ingredients' to 'menu_items',
-- the references remain valid LOGICALLY.
-- The application code has been updated to look up these IDs in 'menu_items' instead of 'ingredients'.

-- 4. (Optional) Drop ingredients table
-- DROP TABLE public.ingredients;
