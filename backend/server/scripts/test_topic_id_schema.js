import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://faufspbhhmvihvevmenb.supabase.co',
  process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhdWZzcGJoaG12aWh2ZXZtZW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ4MDEwMzAsImV4cCI6MjA1MDM3NzAzMH0.7DdLjTFaQnd8FK6-0LJJZgNfJIxbRJr7UJYQE0Dl0QQ'
);

async function recreateTablesWithTextTopicId() {
  try {
    console.log('🔧 Recreating user tables with TEXT topic_id...');

    // Drop existing tables to avoid conflicts
    console.log('1. Dropping existing tables...');
    try {
      await supabase.from('bookmarks').delete().neq('id', 0);
      await supabase.from('reading_history').delete().neq('id', 0);
    } catch (e) {
      console.log('   Tables may not exist yet, continuing...');
    }

    // Test with a simple insert that should fail with INTEGER but work with TEXT
    console.log('2. Testing topic_id data type...');
    
    try {
      // Try to insert a test record with UUID topic_id
      const testBookmark = {
        title: 'Test Bookmark',
        standard: 'PMBOK',
        section: 'Test Section',
        content: 'Test content',
        topic_id: '584b4f88-636a-479a-a088-ba4154faa9f2', // UUID string
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('bookmarks')
        .insert(testBookmark)
        .select()
        .single();

      if (error) {
        console.log('❌ Current schema has INTEGER topic_id, needs to be fixed');
        console.log('   Error:', error.message);
        console.log('   Please manually update the database schema or contact your database admin.');
        console.log('   Required: ALTER TABLE bookmarks ALTER COLUMN topic_id TYPE TEXT;');
        console.log('   Required: ALTER TABLE reading_history ALTER COLUMN topic_id TYPE TEXT;');
        return false;
      } else {
        console.log('✅ Schema is correct - TEXT topic_id is working');
        // Clean up test record
        await supabase.from('bookmarks').delete().eq('id', data.id);
        return true;
      }

    } catch (error) {
      console.log('❌ Error testing schema:', error.message);
      return false;
    }

  } catch (error) {
    console.error('❌ Operation failed:', error.message);
    return false;
  }
}

// Run the check/fix
recreateTablesWithTextTopicId().then(success => {
  if (success) {
    console.log('🎉 Database schema is ready for UUID topic_ids!');
  } else {
    console.log('💥 Database schema needs manual update!');
    console.log('');
    console.log('Manual fix required:');
    console.log('1. Connect to your Supabase database');
    console.log('2. Run: ALTER TABLE bookmarks ALTER COLUMN topic_id TYPE TEXT;');
    console.log('3. Run: ALTER TABLE reading_history ALTER COLUMN topic_id TYPE TEXT;');
  }
  process.exit(success ? 0 : 1);
});

export default recreateTablesWithTextTopicId;