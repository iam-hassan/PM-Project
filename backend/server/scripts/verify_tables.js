import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function verifyTables() {
  console.log('🔍 Verifying database tables...\n');
  
  try {
    // Check topics table
    const { data: topics, error: topicsError } = await supabase
      .from('topics')
      .select('*')
      .limit(1);
    
    if (topicsError) {
      console.log('❌ topics table: NOT FOUND');
      console.log('   Error:', topicsError.message);
    } else {
      console.log('✅ topics table: EXISTS');
      console.log(`   Records: ${topics.length > 0 ? 'Has data' : 'Empty (ready for migration)'}`);
    }
    
    // Check topic_comparisons table
    const { data: comparisons, error: comparisonsError } = await supabase
      .from('topic_comparisons')
      .select('*')
      .limit(1);
    
    if (comparisonsError) {
      console.log('❌ topic_comparisons table: NOT FOUND');
      console.log('   Error:', comparisonsError.message);
    } else {
      console.log('✅ topic_comparisons table: EXISTS');
      console.log(`   Records: ${comparisons.length > 0 ? 'Has data' : 'Empty (ready for migration)'}`);
    }
    
    // Check insights table
    const { data: insights, error: insightsError } = await supabase
      .from('insights')
      .select('*')
      .limit(1);
    
    if (insightsError) {
      console.log('❌ insights table: NOT FOUND');
      console.log('   Error:', insightsError.message);
    } else {
      console.log('✅ insights table: EXISTS');
      console.log(`   Records: ${insights.length > 0 ? 'Has data' : 'Empty (ready for migration)'}`);
    }
    
    // Check books table (should already exist)
    const { data: books, error: booksError } = await supabase
      .from('books')
      .select('id, standard, chunk_number')
      .limit(5);
    
    if (booksError) {
      console.log('\n⚠️  books table: NOT FOUND (needed for migration)');
      console.log('   Error:', booksError.message);
    } else {
      console.log('\n✅ books table: EXISTS');
      console.log(`   Total chunks available: ${books.length > 0 ? books.length + '+' : '0'}`);
      if (books.length > 0) {
        console.log('   Sample standards:', [...new Set(books.map(b => b.standard))].join(', '));
      }
    }
    
    console.log('\n' + '='.repeat(60));
    
    if (!topicsError && !comparisonsError && !insightsError) {
      console.log('🎉 All tables created successfully!');
      console.log('\n📝 Next step: Run topic extraction');
      console.log('   Command: node server/database/migrate_topics.js');
    } else {
      console.log('⚠️  Some tables are missing. Please run the migration SQL.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

verifyTables();
