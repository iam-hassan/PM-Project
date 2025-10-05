import { processChunksToTopics } from '../services/topicExtraction.js';
import { generateCommonComparisons, generateAllInsights } from '../services/precompute.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * ONE-TIME Migration script to:
 * 1. Extract all topics/subtopics from chunks using AI
 * 2. Generate common topic comparisons
 * 3. Generate insights
 * All data is stored in DB - no runtime AI needed after this!
 */
async function runMigration() {
  console.log('🚀 Starting ONE-TIME topic extraction and pre-computation...');
  console.log('This will process all chunks using AI and store everything in the database.');
  console.log('After this runs, all APIs will be FAST (no AI calls at runtime)!\n');
  
  try {
    const standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'];
    
    // Step 1: Extract topics from all chunks
    console.log('\n📖 STEP 1: Extracting Topics from Chunks');
    console.log('=' .repeat(60));
    for (const standard of standards) {
      console.log(`\nProcessing ${standard}...`);
      const result = await processChunksToTopics(standard);
      console.log(`✅ ${standard} complete: ${result.totalTopics} topics, ${result.totalSubtopics} subtopics`);
    } 
    
    // Step 2: Pre-compute common topic comparisons
    console.log('\n\n🔄 STEP 2: Pre-computing Topic Comparisons');
    console.log('=' .repeat(60));
    console.log('Generating comparisons for common PM topics...');
    const comparisonsResult = await generateCommonComparisons();
    console.log(`✅ Generated ${comparisonsResult.total} pre-computed comparisons`);
    
    // Step 3: Generate all insights
    console.log('\n\n📊 STEP 3: Generating Insights');
    console.log('=' .repeat(60));
    console.log('Analyzing all standards and generating insights...');
    const insightsResult = await generateAllInsights();
    console.log(`✅ Generated ${insightsResult.total} insights`);
    
    console.log('\n\n🎉 Migration completed successfully!');
    console.log('\n📌 Summary:');
    console.log(`   - Topics extracted and stored in database`);
    console.log(`   - ${comparisonsResult.total} comparisons pre-computed`);
    console.log(`   - ${insightsResult.total} insights generated`);
    console.log(`\n✨ All APIs will now query the database directly (NO AI calls at runtime)`);
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
