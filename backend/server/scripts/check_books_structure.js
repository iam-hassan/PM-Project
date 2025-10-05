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

async function checkBooksTable() {
  console.log('🔍 Checking books table structure...\n');
  
  try {
    // Try to get one record to see what columns exist
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('❌ Error accessing books table:', error.message);
      return;
    }
    
    if (data && data.length > 0) {
      console.log('✅ Books table found!');
      console.log('\n📋 Columns:', Object.keys(data[0]).join(', '));
      console.log('\n📊 Sample record:');
      console.log(JSON.stringify(data[0], null, 2));
      
      // Count total records
      const { count } = await supabase
        .from('books')
        .select('*', { count: 'exact', head: true });
      
      console.log(`\n📈 Total chunks in database: ${count}`);
    } else {
      console.log('⚠️  Books table exists but is empty');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkBooksTable();
