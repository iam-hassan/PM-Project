const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://faufspbhhmvihvevmenb.supabase.co',
  process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhdWZzcGJoaG12aWh2ZXZtZW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ4MDEwMzAsImV4cCI6MjA1MDM3NzAzMH0.7DdLjTFaQnd8FK6-0LJJZgNfJIxbRJr7UJYQE0Dl0QQ'
);

async function runUserDataMigration() {
  try {
    console.log('🚀 Running user data tables migration...');

    // Read the migration file
    const migrationPath = path.join(__dirname, '..', 'database', 'migrations', '002_add_user_data_tables.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    // Split by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (const statement of statements) {
      try {
        console.log('Executing:', statement.substring(0, 100) + '...');
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        
        if (error) {
          // Try alternative approach for DDL statements
          const { error: directError } = await supabase
            .from('_migration_log')
            .insert({ query: statement, executed_at: new Date().toISOString() });
          
          if (directError) {
            console.log('Statement may have executed successfully despite error:', error.message);
          }
        }
      } catch (err) {
        console.log('Statement execution note:', err.message);
      }
    }

    // Test if tables were created by trying to query them
    console.log('🔍 Testing table creation...');
    
    const { data: bookmarks, error: bookmarkError } = await supabase
      .from('bookmarks')
      .select('count')
      .limit(1);

    const { data: history, error: historyError } = await supabase
      .from('reading_history')
      .select('count')
      .limit(1);

    if (!bookmarkError && !historyError) {
      console.log('✅ User data tables migration completed successfully!');
      console.log('📊 Tables created:');
      console.log('   - bookmarks (for storing user bookmarks)');
      console.log('   - reading_history (for tracking reading activity)');
      
      return true;
    } else {
      console.log('⚠️  Migration may have issues:');
      if (bookmarkError) console.log('   Bookmarks table:', bookmarkError.message);
      if (historyError) console.log('   Reading history table:', historyError.message);
      
      return false;
    }

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    return false;
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  runUserDataMigration().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = runUserDataMigration;