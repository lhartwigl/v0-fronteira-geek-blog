-- Optional additive indexes to accelerate ILIKE text search in /api/posts and /api/admin/media.
-- Safe to run on PostgreSQL/Neon without modifying existing data.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_posts_title_trgm ON posts USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_posts_content_trgm ON posts USING gin (content gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_media_filename_trgm ON media USING gin (filename gin_trgm_ops);
