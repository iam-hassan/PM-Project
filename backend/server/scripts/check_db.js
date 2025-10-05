import dotenv from 'dotenv';
import pool, { supabase } from '../database/db.js';

dotenv.config();

async function check() {
  console.log('🔎 Checking Supabase client and Postgres pool connectivity...');

  try {
    // Supabase simple select (will not print any data)
    const { error: sbError } = await supabase
      .from('books')
      .select('chunk_id')
      .limit(1);

    if (sbError) {
      console.error('❌ Supabase client error:', sbError.message || sbError);
    } else {
      console.log('✅ Supabase client: OK (able to query `books` table)`');
    }
  } catch (err) {
    console.error('❌ Supabase client exception:', err.message || err);
  }

  try {
    const res = await pool.query('SELECT 1 AS ok');
    if (res && res.rows) {
      console.log('✅ Postgres pool: OK (simple query successful)');
    } else {
      console.error('❌ Postgres pool: unexpected response', res);
    }
  } catch (err) {
    console.error('❌ Postgres pool error:', err.message || err);
  } finally {
    // close pool to exit cleanly
    try { await pool.end(); } catch (e) { /* ignore */ }
  }
}

check().then(() => {
  console.log('\n🔚 DB check complete');
  process.exit(0);
}).catch(err => {
  console.error('❌ DB check script failed:', err);
  process.exit(1);
});
