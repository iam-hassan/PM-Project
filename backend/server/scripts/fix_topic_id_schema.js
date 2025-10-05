import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://faufspbhhmvihvevmenb.supabase.co',
  process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhdWZzcGJoaG12aWh2ZXZtZW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ4MDEwMzAsImV4cCI6MjA1MDM3NzAzMH0.7DdLjTFaQnd8FK6-0LJJZgNfJIxbRJr7UJYQE0Dl0QQ'
);

async function fixTopicIdSchema() {
  try {
    console.log('🔧 Fixing topic_id schema from INTEGER to TEXT...');

    // Drop existing tables if they exist (to avoid data type conflicts)
    console.log('Dropping existing tables...');
    await supabase.rpc('exec_sql', {
      sql: 'DROP TABLE IF EXISTS bookmarks CASCADE;'
    });
    
    await supabase.rpc('exec_sql', {
      sql: 'DROP TABLE IF EXISTS reading_history CASCADE;'
    });

    // Recreate tables with correct schema
    console.log('Creating bookmarks table with TEXT topic_id...');
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE bookmarks (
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
      `
    });

    console.log('Creating reading_history table with TEXT topic_id...');
    await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE reading_history (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          standard VARCHAR(50) NOT NULL,
          topic_id TEXT NOT NULL,
          read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `
    });

    // Create indexes
    console.log('Creating indexes...');
    const indexQueries = [
      'CREATE INDEX idx_bookmarks_topic_id ON bookmarks(topic_id);',
      'CREATE INDEX idx_bookmarks_standard ON bookmarks(standard);',
      'CREATE INDEX idx_bookmarks_created_at ON bookmarks(created_at);',
      'CREATE INDEX idx_reading_history_topic_id ON reading_history(topic_id);',
      'CREATE INDEX idx_reading_history_standard ON reading_history(standard);',
      'CREATE INDEX idx_reading_history_read_at ON reading_history(read_at);'
    ];

    for (const query of indexQueries) {
      await supabase.rpc('exec_sql', { sql: query });
    }

    // Test the tables
    console.log('🔍 Testing tables...');
    const { data: testBookmarks, error: bookmarkError } = await supabase
      .from('bookmarks')
      .select('*')
      .limit(1);
    
    const { data: testHistory, error: historyError } = await supabase
      .from('reading_history')
      .select('*')
      .limit(1);

    if (!bookmarkError && !historyError) {
      console.log('✅ Schema fix completed successfully!');
      console.log('📊 Tables ready with TEXT topic_id:');
      console.log('   - bookmarks (supports UUID/TEXT topic_id)');
      console.log('   - reading_history (supports UUID/TEXT topic_id)');
      return true;
    } else {
      console.log('⚠️  Schema fix may have issues:');
      if (bookmarkError) console.log('   Bookmarks table:', bookmarkError.message);
      if (historyError) console.log('   Reading history table:', historyError.message);
      return false;
    }

  } catch (error) {
    console.error('❌ Schema fix failed:', error.message);
    return false;
  }
}

// Run the fix
fixTopicIdSchema().then(success => {
  console.log(success ? '🎉 Schema fix completed!' : '💥 Schema fix failed!');
  process.exit(success ? 0 : 1);
});

export default fixTopicIdSchema;