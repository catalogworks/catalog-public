CREATE TYPE image_position_type AS ENUM (
  'bottom',
  'center',
  'left',
  'left-bottom',
  'left-top',
  'right',
  'right-bottom',
  'right-top',
  'top'
);

ALTER TABLE public.featured_items
ADD COLUMN image_position image_position_type NOT NULL DEFAULT 'center';
