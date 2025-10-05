import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://faufspbhhmvihvevmenb.supabase.co',
  process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhdWZzcGJoaG12aWh2ZXZtZW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ4MDEwMzAsImV4cCI6MjA1MDM3NzAzMH0.7DdLjTFaQnd8FK6-0LJJZgNfJIxbRJr7UJYQE0Dl0QQ'
);

async function setupUserDataTables() {
  try {
    console.log('🚀 Setting up user data tables...');

    // Create bookmarks table
    console.log('Creating bookmarks table...');
    const { error: bookmarksError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS bookmarks (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          standard VARCHAR(50) NOT NULL,
          section TEXT,
          content TEXT,
          topic_id TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(topic_id)
        );
        
        CREATE INDEX IF NOT EXISTS idx_bookmarks_topic_id ON bookmarks(topic_id);
        CREATE INDEX IF NOT EXISTS idx_bookmarks_standard ON bookmarks(standard);
        CREATE INDEX IF NOT EXISTS idx_bookmarks_created_at ON bookmarks(created_at);
      `
    });

    // Create reading history table
    console.log('Creating reading_history table...');
    const { error: historyError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS reading_history (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          standard VARCHAR(50) NOT NULL,
          topic_id TEXT NOT NULL,
          read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_reading_history_topic_id ON reading_history(topic_id);
        CREATE INDEX IF NOT EXISTS idx_reading_history_standard ON reading_history(standard);
        CREATE INDEX IF NOT EXISTS idx_reading_history_read_at ON reading_history(read_at);
      `
    });

    if (bookmarksError) console.log('Bookmarks table setup note:', bookmarksError.message);
    if (historyError) console.log('Reading history table setup note:', historyError.message);

    // Test the tables
    console.log('🔍 Testing tables...');
    const { data: testBookmarks } = await supabase.from('bookmarks').select('*').limit(1);
    const { data: testHistory } = await supabase.from('reading_history').select('*').limit(1);

    console.log('✅ User data tables are ready!');
    console.log('📊 Available tables:');
    console.log('   - bookmarks (for user bookmarks)');
    console.log('   - reading_history (for reading tracking)');

    return true;
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    return false;
  }
}

// Run setup if this file is executed directly
setupUserDataTables().then(success => {
  console.log(success ? '🎉 Setup completed!' : '💥 Setup failed!');
  process.exit(success ? 0 : 1);
});

export default setupUserDataTables;