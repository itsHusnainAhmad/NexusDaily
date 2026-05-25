
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  color TEXT DEFAULT '#8b0000',
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO categories (slug, label, color, sort_order)
VALUES 
  ('politics', 'Politics', '#8b0000', 1),
  ('sports', 'Sports', '#1a5fa0', 2),
  ('business', 'Business', '#166534', 3),
  ('health', 'Health', '#065f46', 4),
  ('technology', 'Technology', '#1e3a8a', 5),
  ('world', 'World', '#7c2d12', 6),
  ('pakistan', 'Pakistan', '#047857', 7),
  ('general', 'General', '#4b5563', 8)
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active categories"
  ON categories FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin full access to categories"
  ON categories FOR ALL
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));


DO $$
DECLARE 
    constraint_name text;
BEGIN
    SELECT conname INTO constraint_name
    FROM pg_constraint
    WHERE conrelid = 'articles'::regclass
      AND contype = 'c' 
      AND pg_get_constraintdef(oid) LIKE '%category%';
      
    IF constraint_name IS NOT NULL THEN
        EXECUTE 'ALTER TABLE articles DROP CONSTRAINT ' || constraint_name;
    END IF;
END $$;


CREATE TABLE IF NOT EXISTS ads (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slot TEXT NOT NULL CHECK (slot IN ('top_leaderboard', 'mid_leaderboard', 'bottom_leaderboard', 'skyscraper', 'square')),
  image_url TEXT NOT NULL,
  link_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER ads_updated_at
  BEFORE UPDATE ON ads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE ads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active ads"
  ON ads FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin full access to ads"
  ON ads FOR ALL
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

INSERT INTO storage.buckets (id, name, public)
VALUES ('ads', 'ads', true)
ON CONFLICT DO NOTHING;

CREATE POLICY "Public read ads images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'ads');

CREATE POLICY "Only admins upload ads images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'ads' AND
    EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid())
  );
