import express from 'express';
import { supabase } from '../database/db.js';

const router = express.Router();

/**
 * GET /api/insights
 * Get pre-computed overall insights (FAST - no AI calls)
 */
router.get('/', async (req, res) => {
  try {
    console.log('📊 Fetching pre-computed insights...');
    
    const { data, error } = await supabase
      .from('insights')
      .select('*')
      .eq('insight_type', 'overall')
      .single();
    
    if (error) {
      return res.status(404).json({
        error: 'No insights found. Please run the migration script to generate insights.',
        suggestion: 'Run: node backend/server/database/migrate_topics.js'
      });
    }
    
    res.json({
      success: true,
      insights: data.data,
      generated_at: data.created_at,
      from_cache: true
    });
    
  } catch (error) {
    console.error('Insights error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/insights/topics
 * Get all topics with optional filtering
 */
router.get('/topics', async (req, res) => {
  try {
    const { standard, category } = req.query;
    
    let query = supabase
      .from('topics')
      .select(`
        id,
        standard,
        title,
        description,
        category,
        page_start,
        page_end,
        subtopics:topics!parent_topic_id(id, title, description)
      `)
      .is('parent_topic_id', null)
      .order('page_start', { ascending: true });
    
    if (standard) {
      query = query.eq('standard', standard);
    }
    
    if (category) {
      query = query.eq('category', category);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    res.json({
      success: true,
      standard: standard || 'all',
      category: category || 'all',
      total: data.length,
      topics: data
    });
    
  } catch (error) {
    console.error('Topics error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/insights/coverage
 * Get pre-computed coverage analysis
 */
router.get('/coverage', async (req, res) => {
  try {
    const { standard } = req.query;
    
    let query = supabase
      .from('insights')
      .select('*')
      .eq('insight_type', 'coverage');
    
    if (standard) {
      query = query.eq('standard', standard);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    if (data.length === 0) {
      return res.status(404).json({
        error: 'No coverage data found. Please run the migration script.',
        suggestion: 'Run: node backend/server/database/migrate_topics.js'
      });
    }
    
    // Format response
    const coverage = data.reduce((acc, insight) => {
      acc[insight.standard] = insight.data;
      return acc;
    }, {});
    
    res.json({
      success: true,
      coverage,
      generated_at: data[0].created_at,
      from_cache: true
    });
    
  } catch (error) {
    console.error('Coverage error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/insights/statistics
 * Get pre-computed statistics
 */
router.get('/statistics', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('insights')
      .select('*')
      .eq('insight_type', 'statistics')
      .single();
    
    if (error) {
      return res.status(404).json({
        error: 'No statistics found. Please run the migration script.',
        suggestion: 'Run: node backend/server/database/migrate_topics.js'
      });
    }
    
    res.json({
      success: true,
      statistics: data.data,
      generated_at: data.created_at,
      from_cache: true
    });
    
  } catch (error) {
    console.error('Statistics error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/insights/categories
 * Get all available categories across all standards
 */
router.get('/categories', async (req, res) => {
  try {
    const { standard } = req.query;
    
    let query = supabase
      .from('topics')
      .select('category, standard')
      .not('category', 'is', null);
    
    if (standard) {
      query = query.eq('standard', standard);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    // Group by standard and category
    const categoriesByStandard = data.reduce((acc, item) => {
      if (!acc[item.standard]) {
        acc[item.standard] = new Set();
      }
      acc[item.standard].add(item.category);
      return acc;
    }, {});
    
    // Convert Sets to Arrays and count
    const formattedCategories = Object.entries(categoriesByStandard).map(([std, cats]) => ({
      standard: std,
      categories: Array.from(cats),
      count: cats.size
    }));
    
    res.json({
      success: true,
      by_standard: formattedCategories,
      all_categories: [...new Set(data.map(d => d.category))]
    });
    
  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
