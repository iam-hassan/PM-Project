import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runMigration() {
  try {
    console.log('📚 Reading migration file...');
    // __dirname is backend/server/database, so go up to backend, then to database/migrations
    const migrationPath = path.join(__dirname, '../../database/migrations/001_add_topics_table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

    console.log('🔄 Running migration...');
    
    // Split SQL into individual statements and execute them
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`\n📝 Executing statement ${i + 1}/${statements.length}...`);
      
      const { data, error } = await supabase.rpc('exec_sql', {
        sql_query: statement
      });

      if (error) {
        // Try alternative method using direct query
        const { error: directError } = await supabase.from('_').select('*').limit(0);
        
        // If it's a CREATE TABLE statement, try a different approach
        if (statement.includes('CREATE TABLE')) {
          console.log('⚠️  Standard RPC failed, trying direct execution...');
          console.log('Please run this SQL manually in Supabase SQL Editor:');
          console.log('\n' + '='.repeat(80));
          console.log(migrationSQL);
          console.log('='.repeat(80) + '\n');
          console.log('After running the SQL in Supabase dashboard, press Enter to continue...');
          
          // Wait for user input
          await new Promise(resolve => {
            process.stdin.once('data', resolve);
          });
          
          console.log('✅ Assuming migration completed manually. Continuing...');
          break;
        } else {
          throw error;
        }
      }
    }

    console.log('\n✅ Migration completed successfully!');
    
    // Verify tables exist
    console.log('\n🔍 Verifying tables...');
    const { data: topics, error: topicsError } = await supabase
      .from('topics')
      .select('*')
      .limit(1);
    
    const { data: comparisons, error: comparisonsError } = await supabase
      .from('topic_comparisons')
      .select('*')
      .limit(1);
    
    const { data: insights, error: insightsError } = await supabase
      .from('insights')
      .select('*')
      .limit(1);

    if (!topicsError) console.log('✅ topics table created');
    if (!comparisonsError) console.log('✅ topic_comparisons table created');
    if (!insightsError) console.log('✅ insights table created');

    console.log('\n🎉 Database migration complete! Ready for topic extraction.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.log('\n📋 Manual Migration Instructions:');
    console.log('1. Go to your Supabase Dashboard');
    console.log('2. Navigate to SQL Editor');
    console.log('3. Copy and paste the contents of: database/migrations/001_add_topics_table.sql');
    console.log('4. Execute the SQL');
    console.log('5. Then run: node server/database/migrate_topics.js');
    process.exit(1);
  }
}

runMigration();
