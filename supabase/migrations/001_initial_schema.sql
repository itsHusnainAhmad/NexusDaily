
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE articles (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug          TEXT UNIQUE NOT NULL,
  title         TEXT NOT NULL,
  body          TEXT NOT NULL,
  summary       TEXT,
  category      TEXT NOT NULL CHECK (category IN (
                  'politics', 'sports', 'business',
                  'entertainment', 'health', 'technology', 'world', 'general'
                )),
  author_name   TEXT DEFAULT 'Nexus Daily',
  image_url     TEXT,
  image_alt     TEXT,
  status        TEXT NOT NULL DEFAULT 'draft'
                CHECK (status IN ('draft', 'published', 'archived')),
  is_ai_draft   BOOLEAN DEFAULT false,
  is_featured   BOOLEAN DEFAULT false,
  source_url    TEXT,
  source_name   TEXT,
  published_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER articles_updated_at
  BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_articles_status    ON articles(status);
CREATE INDEX idx_articles_category  ON articles(category);
CREATE INDEX idx_articles_published ON articles(published_at DESC);
CREATE INDEX idx_articles_slug      ON articles(slug);
CREATE INDEX idx_articles_featured  ON articles(is_featured) WHERE is_featured = true;

CREATE TABLE akhbar_editions (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  edition_date DATE NOT NULL,
  city        TEXT NOT NULL DEFAULT 'sahiwal'
              CHECK (city IN ('sahiwal')),

  title       TEXT,
  is_published BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_akhbar_date_city ON akhbar_editions(edition_date, city);

CREATE TABLE akhbar_pages (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  edition_id   UUID NOT NULL REFERENCES akhbar_editions(id) ON DELETE CASCADE,
  page_number  INTEGER NOT NULL,
  image_url    TEXT NOT NULL,
  pdf_url      TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(edition_id, page_number)
);

CREATE TABLE subscribers (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  city        TEXT,
  topics      TEXT[] DEFAULT '{}',
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_phone UNIQUE(phone)
);

CREATE TABLE admin_users (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT NOT NULL UNIQUE,
  role       TEXT NOT NULL DEFAULT 'editor'
             CHECK (role IN ('super_admin', 'editor')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE articles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE akhbar_editions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE akhbar_pages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers      ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users      ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published articles" ON articles FOR SELECT USING (status = 'published');
CREATE POLICY "Admin full access to articles" ON articles FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));

CREATE POLICY "Public read published editions" ON akhbar_editions FOR SELECT USING (is_published = true);
CREATE POLICY "Admin full access to editions" ON akhbar_editions FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Public read pages of published editions" ON akhbar_pages FOR SELECT USING (EXISTS (SELECT 1 FROM akhbar_editions WHERE akhbar_editions.id = akhbar_pages.edition_id AND akhbar_editions.is_published = true));
CREATE POLICY "Admin full access to pages" ON akhbar_pages FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Anyone can subscribe" ON subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin manages subscribers" ON subscribers FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can view admin list" ON admin_users FOR SELECT USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));



INSERT INTO storage.buckets (id, name, public)
VALUES ('article-images', 'article-images', true)
ON CONFLICT DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('akhbar-pages', 'akhbar-pages', true)
ON CONFLICT DO NOTHING;

CREATE POLICY "Public read article images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'article-images');

CREATE POLICY "Only admins upload article images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'article-images' AND
    EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid())
  );

CREATE POLICY "Public read akhbar pages"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'akhbar-pages');

CREATE POLICY "Only admins upload akhbar pages"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'akhbar-pages' AND
    EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid())
  );

