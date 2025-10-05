import express from 'express';
import { supabase } from '../database/db.js';
import { generateInsights, extractTopics } from '../services/openai.js';

const router = express.Router();

/**
 * GET /api/insights
 * Generate comprehensive insights across all standards
 */
router.get('/', async (req, res) => {
  try {
    console.log('📊 Generating insights across all standards...');
    
    // Get sample content from each standard
    const standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'];
    const allStandardsContent = {};
    
    for (const standard of standards) {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('book', standard)
        .order('start_page', { ascending: true })
        .limit(20); // Get first 20 chunks for overview
      
      if (!error && data) {
        allStandardsContent[standard] = {
          name: standard,
          chunks: data,
          total_chunks: data.length
        };
      }
    }
    
    // Generate AI insights
    const insights = await generateInsights(allStandardsContent);
    
    res.json({
      success: true,
      insights
    });
    
  } catch (error) {
    console.error('Insights generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/insights/topics
 * Extract and list all major topics covered in standards
 */
router.get('/topics', async (req, res) => {
  try {
    const { standard } = req.query;
    
    let query = supabase
      .from('books')
      .select('content, book, chunk_id, start_page, end_page');
    
    if (standard) {
      query = query.eq('book', standard);
    }
    
    const { data, error } = await query
      .order('start_page', { ascending: true })
      .limit(50);
    
    if (error) throw error;
    
    // Extract topics from content
    const combinedContent = data.map(chunk => chunk.content).join('\n\n');
    const topics = await extractTopics(combinedContent);
    
    res.json({
      success: true,
      standard: standard || 'all',
      topics
    });
    
  } catch (error) {
    console.error('Topics extraction error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/insights/coverage
 * Analyze coverage of different PM areas across standards
 */
router.get('/coverage', async (req, res) => {
  try {
    const pmAreas = [
      'Risk Management',
      'Stakeholder Management',
      'Quality Management',
      'Resource Management',
      'Schedule Management',
      'Cost Management',
      'Integration Management',
      'Scope Management',
      'Communication Management',
      'Procurement Management'
    ];
    
    const coverage = {};
    
    for (const standard of ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502']) {
      coverage[standard] = {};
      
      for (const area of pmAreas) {
        const { count, error } = await supabase
          .from('books')
          .select('*', { count: 'exact', head: true })
          .eq('book', standard)
          .textSearch('content', area);
        
        if (!error) {
          coverage[standard][area] = count || 0;
        }
      }
    }
    
    res.json({
      success: true,
      coverage,
      areas: pmAreas
    });
    
  } catch (error) {
    console.error('Coverage analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/insights/statistics
 * Get detailed statistics about the standards repository
 */
router.get('/statistics', async (req, res) => {
  try {
    // Get overall statistics
    const { data: allChunks, error } = await supabase
      .from('books')
      .select('book, start_page, end_page, content');
    
    if (error) throw error;
    
    const statistics = allChunks.reduce((acc, chunk) => {
      if (!acc[chunk.book]) {
        acc[chunk.book] = {
          name: chunk.book,
          total_chunks: 0,
          total_pages: 0,
          total_words: 0,
          total_characters: 0,
          average_chunk_size: 0,
          page_range: { min: Infinity, max: -Infinity }
        };
      }
      
      acc[chunk.book].total_chunks++;
      acc[chunk.book].total_pages = Math.max(
        acc[chunk.book].total_pages,
        chunk.end_page - chunk.start_page + 1
      );
      acc[chunk.book].total_words += chunk.content.split(/\s+/).length;
      acc[chunk.book].total_characters += chunk.content.length;
      acc[chunk.book].page_range.min = Math.min(acc[chunk.book].page_range.min, chunk.start_page);
      acc[chunk.book].page_range.max = Math.max(acc[chunk.book].page_range.max, chunk.end_page);
      
      return acc;
    }, {});
    
    // Calculate averages
    Object.values(statistics).forEach(stat => {
      stat.average_chunk_size = Math.round(stat.total_characters / stat.total_chunks);
      stat.average_words_per_chunk = Math.round(stat.total_words / stat.total_chunks);
    });
    
    const totalChunks = Object.values(statistics).reduce((sum, s) => sum + s.total_chunks, 0);
    const totalWords = Object.values(statistics).reduce((sum, s) => sum + s.total_words, 0);
    
    res.json({
      success: true,
      by_standard: statistics,
      overall: {
        total_standards: Object.keys(statistics).length,
        total_chunks: totalChunks,
        total_words: totalWords,
        total_characters: Object.values(statistics).reduce((sum, s) => sum + s.total_characters, 0)
      }
    });
    
  } catch (error) {
    console.error('Statistics error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
