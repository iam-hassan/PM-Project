import express from 'express';
import { supabase } from '../database/db.js';
import { searchTopicsWithAI } from '../services/topicExtraction.js';

const router = express.Router();

/**
 * POST /api/search
 * Search across topics with optional AI enhancement
 */
router.post('/', async (req, res) => {
  try {
    const { 
      query, 
      standards = [], // Filter by specific standards
      useAI = false,   // Use AI semantic search
      category = null,  // Filter by category
      limit = 20,
      offset = 0 
    } = req.body;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Query is required' });
    }
    
    console.log(`🔍 Searching topics for: "${query}" (AI: ${useAI})`);
    
    // If AI search is enabled, use the AI-enhanced search
    if (useAI) {
      const aiResults = await searchTopicsWithAI(query, standards);
      return res.json({
        success: true,
        query,
        ...aiResults
      });
    }
    
    // Standard database search using full-text search on topics
    let dbQuery = supabase
      .from('topics')
      .select(`
        *,
        subtopics:topics!parent_topic_id(*)
      `, { count: 'exact' })
      .textSearch('content_tsv', query);
    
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
      ai_enhanced: false,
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
    
    const client = await pool.connect();
    try {
      // Search for multiple topics
      const topicSearches = await Promise.all(
        topics.map(async (topic) => {
          let query = `
            SELECT *, 
                   ts_rank(content_tsv, plainto_tsquery('english', $1)) as rank
            FROM books
            WHERE content_tsv @@ plainto_tsquery('english', $1)
          `;
          const params = [topic];
          
          if (standards.length > 0) {
            query += ` AND book = ANY($2)`;
            params.push(standards);
          }
          
          query += ` ORDER BY rank DESC LIMIT 5`;
          
          const result = await client.query(query, params);
          return {
            topic,
            results: result.rows
          };
        })
      );
      
      res.json({
        success: true,
        topics: topicSearches
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error('Topics search error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/search/suggest/:query
 * Get search suggestions based on content
 */
router.get('/suggest/:query', async (req, res) => {
  try {
    const { query } = req.params;
    
    if (!query || query.length < 2) {
      return res.json({ suggestions: [] });
    }
    
    const client = await pool.connect();
    try {
      // Get top matching terms from content
      const result = await client.query(`
        SELECT DISTINCT 
          ts_headline('english', content, plainto_tsquery('english', $1),
            'MaxWords=3, MinWords=1') as suggestion
        FROM books
        WHERE content_tsv @@ plainto_tsquery('english', $1)
        LIMIT 10
      `, [query]);
      
      const suggestions = result.rows.map(row => row.suggestion);
      
      res.json({
        success: true,
        query,
        suggestions
      });
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error('Suggestions error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
