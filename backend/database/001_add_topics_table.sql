-- Migration: Add topics and pre-computed comparisons tables
-- This allows us to store ALL extracted data once and query it fast

-- Topics table (main topics and subtopics from each standard)
CREATE TABLE IF NOT EXISTS public.topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  standard text NOT NULL,
  title text NOT NULL,
  description text,
  category text,
  page_start integer,
  page_end integer,
  content text NOT NULL,
  parent_topic_id uuid REFERENCES public.topics(id),
  key_points jsonb DEFAULT '[]',
  related_topics jsonb DEFAULT '[]',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Pre-computed topic comparisons (stored once, queried many times)
CREATE TABLE IF NOT EXISTS public.topic_comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_query text NOT NULL,
  standards text[] NOT NULL,
  similarities jsonb DEFAULT '[]',
  differences jsonb DEFAULT '[]',
  unique_points jsonb DEFAULT '[]',
  practical_applications jsonb DEFAULT '[]',
  summary text,
  related_topic_ids uuid[],
  created_at timestamptz DEFAULT now()
);

-- Pre-computed insights (generated once from all standards)
CREATE TABLE IF NOT EXISTS public.insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  insight_type text NOT NULL, -- 'overall', 'coverage', 'statistics'
  standard text, -- NULL for cross-standard insights
  data jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_topics_standard ON public.topics(standard);
CREATE INDEX IF NOT EXISTS idx_topics_category ON public.topics(category);
CREATE INDEX IF NOT EXISTS idx_topics_parent ON public.topics(parent_topic_id);
CREATE INDEX IF NOT EXISTS idx_topic_comparisons_query ON public.topic_comparisons(topic_query);
CREATE INDEX IF NOT EXISTS idx_topic_comparisons_standards ON public.topic_comparisons USING GIN(standards);
CREATE INDEX IF NOT EXISTS idx_insights_type ON public.insights(insight_type);
CREATE INDEX IF NOT EXISTS idx_insights_standard ON public.insights(standard);

-- Full-text search on topic content
ALTER TABLE public.topics
  ADD COLUMN IF NOT EXISTS content_tsv tsvector;

CREATE INDEX IF NOT EXISTS idx_topics_content_tsv
  ON public.topics USING GIN (content_tsv);

-- Trigger to auto-update tsvector
CREATE OR REPLACE FUNCTION public.topics_tsv_trigger() RETURNS trigger AS $$
begin
  new.content_tsv := to_tsvector('english', 
    coalesce(new.title, '') || ' ' ||
    coalesce(new.description, '') || ' ' ||
    coalesce(new.content, '')
  );
  new.updated_at := now();
  return new;
end
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tsvectorupdate_topics ON public.topics;

CREATE TRIGGER tsvectorupdate_topics
  BEFORE INSERT OR UPDATE ON public.topics
  FOR EACH ROW EXECUTE FUNCTION public.topics_tsv_trigger();

-- Indexes for faster topic searches (commonly searched topics)
CREATE INDEX IF NOT EXISTS idx_topics_title ON public.topics(title);
CREATE INDEX IF NOT EXISTS idx_topics_pages ON public.topics(page_start, page_end);

COMMENT ON TABLE public.topics IS 'Structured topics and subtopics extracted from PM standards content';
COMMENT ON TABLE public.topic_comparisons IS 'Pre-computed comparisons between standards on various topics';
COMMENT ON TABLE public.insights IS 'Pre-computed insights and analytics about PM standards';
