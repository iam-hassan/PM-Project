import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabase } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding with Supabase...');
    
    // Read JSON files from output_json directory
    const jsonDir = path.join(__dirname, '../../output_json');
    const files = await fs.readdir(jsonDir);
    
    let totalInserted = 0;
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        console.log(`📄 Processing ${file}...`);
        
        const filePath = path.join(jsonDir, file);
        const data = await fs.readFile(filePath, 'utf-8');
        const chunks = JSON.parse(data);
        
        // Prepare data for Supabase
        const booksData = chunks.map(chunk => ({
          book: chunk.book,
          chunk_id: chunk.chunk_id,
          start_page: chunk.start_page,
          end_page: chunk.end_page,
          content: chunk.content,
          metadata: {
            source_file: file,
            imported_at: new Date().toISOString()
          }
        }));
        
        // Insert in batches of 100 to avoid payload limits
        const batchSize = 100;
        for (let i = 0; i < booksData.length; i += batchSize) {
          const batch = booksData.slice(i, i + batchSize);
          
          const { data: insertedData, error } = await supabase
            .from('books')
            .upsert(batch, { 
              onConflict: 'chunk_id',
              ignoreDuplicates: false 
            });
          
          if (error) {
            console.error(`❌ Error inserting batch from ${file}:`, error);
            throw error;
          }
          
          totalInserted += batch.length;
          console.log(`  ✓ Inserted batch ${Math.floor(i / batchSize) + 1} (${batch.length} chunks)`);
        }
        
        console.log(`✅ Completed ${file}: ${chunks.length} chunks`);
      }
    }
    
    console.log(`\n🎉 Database seeded successfully! Total chunks: ${totalInserted}`);
    
    // Display statistics
    const { data: stats, error: statsError } = await supabase
      .from('books')
      .select('book, start_page, end_page, content')
      .order('book');
    
    if (!statsError && stats) {
      const statsByBook = stats.reduce((acc, row) => {
        if (!acc[row.book]) {
          acc[row.book] = {
            book: row.book,
            total_chunks: 0,
            first_page: Infinity,
            last_page: -Infinity,
            total_content_length: 0
          };
        }
        acc[row.book].total_chunks++;
        acc[row.book].first_page = Math.min(acc[row.book].first_page, row.start_page);
        acc[row.book].last_page = Math.max(acc[row.book].last_page, row.end_page);
        acc[row.book].total_content_length += row.content.length;
        return acc;
      }, {});
      
      console.log('\n📊 Statistics by Standard:');
      console.table(Object.values(statsByBook));
    }
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

seedDatabase();
