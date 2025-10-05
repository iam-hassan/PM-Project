import express from 'express';
import { supabase } from '../database/db.js';

const router = express.Router();

/**
 * POST /api/search
 * Search topics with semantic (full-text) or keyword (LIKE) search
 */
router.post('/', async (req, res) => {
  try {
    const { 
      query, 
      standards = [],
      category = null,
      useAI = true,  // true = semantic search, false = keyword search
      limit = 20,
      offset = 0 
    } = req.body;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Query is required' });
    }
    
    console.log(`🔍 Searching topics for: "${query}" (${useAI ? 'semantic' : 'keyword'} mode)`);
    
    let dbQuery = supabase
      .from('topics')
      .select(`
        id,
        standard,
        title,
        description,
        category,
        page_start,
        page_end,
        content,
        key_points,
        subtopics:topics!parent_topic_id(id, title, description, page_start, page_end)
      `, { count: 'exact' });
    
    if (useAI) {
      // Semantic search using full-text search
      const tsQuery = query.trim().split(/\s+/).join(' & ');
      dbQuery = dbQuery.textSearch('content_tsv', tsQuery);
    } else {
      // Keyword search using ILIKE on title, description, and content
      dbQuery = dbQuery.or(`title.ilike.%${query}%,description.ilike.%${query}%,content.ilike.%${query}%`);
    }
    
    // Filter by standards if specified
    if (standards.length > 0) {
      dbQuery = dbQuery.in('standard', standards);
    }
    
    // Filter by category if specified
    if (category) {
      dbQuery = dbQuery.eq('category', category);
    }
    
    dbQuery = dbQuery
      .order('page_start', { ascending: true })
      .range(offset, offset + limit - 1);
    
    const { data: results, error, count } = await dbQuery;
    
    if (error) throw error;
    
    res.json({
      success: true,
      query,
      results,
      total: count,
      pagination: {
        limit,
        offset,
        has_more: offset + limit < count
      }
    });
    
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/search/topics
 * Search for specific topics across standards
 */
router.post('/topics', async (req, res) => {
  try {
    const { topics, standards = [] } = req.body;
    
    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ error: 'Topics array is required' });
    }
    
    const topicSearches = await Promise.all(
      topics.map(async (topic) => {
        let query = supabase
          .from('topics')
          .select('*')
          .textSearch('content_tsv', topic)
          .limit(5);
        
        if (standards.length > 0) {
          query = query.in('standard', standards);
        }
        
        const { data, error } = await query;
        
        return {
          topic,
          results: error ? [] : data
        };
      })
    );
    
    res.json({
      success: true,
      topics: topicSearches
    });
    
  } catch (error) {
    console.error('Topics search error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/search/suggest/:query
 * Get search suggestions based on topic titles
 */
router.get('/suggest/:query', async (req, res) => {
  try {
    const { query } = req.params;
    
    if (!query || query.length < 2) {
      return res.json({ suggestions: [] });
    }
    
    const { data, error } = await supabase
      .from('topics')
      .select('title, standard, category')
      .ilike('title', `%${query}%`)
      .limit(10);
    
    if (error) throw error;
    
    const suggestions = data.map(t => ({
      title: t.title,
      standard: t.standard,
      category: t.category
    }));
    
    res.json({
      success: true,
      query,
      suggestions
    });
    
  } catch (error) {
    console.error('Suggestions error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
