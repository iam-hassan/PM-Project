-- Create bookmarks table
CREATE TABLE IF NOT EXISTS bookmarks (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    standard VARCHAR(50) NOT NULL,
    section TEXT,
    content TEXT,
    topic_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reading history table
CREATE TABLE IF NOT EXISTS reading_history (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    standard VARCHAR(50) NOT NULL,
    topic_id TEXT NOT NULL,
    read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bookmarks_topic_id ON bookmarks(topic_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_standard ON bookmarks(standard);
CREATE INDEX IF NOT EXISTS idx_bookmarks_created_at ON bookmarks(created_at);

CREATE INDEX IF NOT EXISTS idx_reading_history_topic_id ON reading_history(topic_id);
CREATE INDEX IF NOT EXISTS idx_reading_history_standard ON reading_history(standard);
CREATE INDEX IF NOT EXISTS idx_reading_history_read_at ON reading_history(read_at);

-- Add unique constraint to prevent duplicate bookmarks for same topic
ALTER TABLE bookmarks 
ADD CONSTRAINT unique_bookmark_per_topic 
UNIQUE (topic_id);

-- Add constraint to prevent duplicate reading history entries
-- (we'll handle this in the API by updating existing records)

-- Create trigger to update updated_at timestamp on bookmarks
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_bookmarks_updated_at 
BEFORE UPDATE ON bookmarks 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();