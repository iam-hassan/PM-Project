-- SQL to create the `books` table to receive imported chunk rows

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book text,
  chunk_id text,
  start_page integer,
  end_page integer,
  content text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

-- Optional: tsvector for FTS
ALTER TABLE public.books
  ADD COLUMN IF NOT EXISTS content_tsv tsvector;

CREATE INDEX IF NOT EXISTS idx_books_content_tsv
  ON public.books USING GIN (content_tsv);

CREATE OR REPLACE FUNCTION public.books_tsv_trigger() RETURNS trigger AS $$
begin
  new.content_tsv := to_tsvector('english', coalesce(new.content, ''));
  return new;
end
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tsvectorupdate_books ON public.books;

CREATE TRIGGER tsvectorupdate_books
  BEFORE INSERT OR UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.books_tsv_trigger();
