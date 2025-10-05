import express from 'express';
import { supabase } from '../database/db.js';
import pool from '../database/db.js';
import { compareStandards } from '../services/openai.js';

const router = express.Router();

import express from 'express';
import { supabase } from '../database/db.js';

const router = express.Router();

/**
 * POST /api/comparison
 * Get pre-computed comparison from database (FAST - no AI calls)
 */
router.post('/', async (req, res) => {
  try {
    const { topic, standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'] } = req.body;
    
    if (!topic || topic.trim().length === 0) {
      return res.status(400).json({ error: 'Topic is required' });
    }
    
    console.log(`🔍 Looking up pre-computed comparison for: "${topic}"`);
    
    // Try to find exact match first
    let { data: comparison, error } = await supabase
      .from('topic_comparisons')
      .select('*')
      .eq('topic_query', topic)
      .single();
    
    // If no exact match, try fuzzy match using full-text search
    if (error || !comparison) {
      console.log('  No exact match, searching similar topics...');
      
      const { data: similarComparisons } = await supabase
        .from('topic_comparisons')
        .select('*')
        .textSearch('topic_query', topic)
        .limit(1);
      
      if (similarComparisons && similarComparisons.length > 0) {
        comparison = similarComparisons[0];
        console.log(`  Found similar topic: "${comparison.topic_query}"`);
      }
    }
    
    // If still no match, search topics and return basic comparison
    if (!comparison) {
      console.log('  No pre-computed comparison found, searching topics...');
      
      const standardsTopics = {};
      
      for (const standard of standards) {
        const { data: matchingTopics } = await supabase
          .from('topics')
          .select('*')
          .eq('standard', standard)
          .textSearch('content_tsv', topic)
          .limit(3);
        
        if (matchingTopics && matchingTopics.length > 0) {
          standardsTopics[standard] = matchingTopics;
        }
      }
      
      const availableStandards = Object.keys(standardsTopics);
      
      if (availableStandards.length < 2) {
        return res.json({
          success: true,
          message: 'Not enough standards have content on this topic for comparison',
          topic,
          available_in: availableStandards,
          comparison: null
        });
      }
      
      // Return basic topic info without AI comparison
      return res.json({
        success: true,
        topic,
        standards: availableStandards,
        topics_found: standardsTopics,
        message: 'Topics found but no pre-computed comparison available. Run migration to generate comparisons.'
      });
    }
    
    // Return pre-computed comparison from database
    res.json({
      success: true,
      topic: comparison.topic_query,
      standards: comparison.standards,
      comparison: {
        similarities: comparison.similarities,
        differences: comparison.differences,
        unique_points: comparison.unique_points,
        practical_applications: comparison.practical_applications,
        summary: comparison.summary
      },
      from_cache: true
    });
    
  } catch (error) {
    console.error('Comparison error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/comparison/history
 * Get comparison history
 */
router.get('/history', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const { data, error } = await supabase
      .from('comparison_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));
    
    if (error) throw error;
    
    res.json({
      success: true,
      history: data
    });
    
  } catch (error) {
    console.error('Error fetching comparison history:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/comparison/multi-topic
 * Compare standards on multiple topics at once
 */
router.post('/multi-topic', async (req, res) => {
  try {
    const { topics, standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'] } = req.body;
    
    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ error: 'Topics array is required' });
    }
    
    const comparisons = await Promise.all(
      topics.map(async (topic) => {
        const standardsContent = {};
        const client = await pool.connect();
        
        try {
          for (const standard of standards) {
            const result = await client.query(`
              SELECT *, 
                     ts_rank(content_tsv, plainto_tsquery('english', $1)) as rank
              FROM books
              WHERE book = $2 AND content_tsv @@ plainto_tsquery('english', $1)
              ORDER BY rank DESC
              LIMIT 5
            `, [topic, standard]);
            
            if (result.rows.length > 0) {
              standardsContent[standard] = result.rows;
            }
          }
        } finally {
          client.release();
        }
        
        const availableStandards = Object.keys(standardsContent);
        
        if (availableStandards.length < 2) {
          return {
            topic,
            available_in: availableStandards,
            comparison: null
          };
        }
        
        const comparison = await compareStandards(topic, standardsContent);
        
        return {
          topic,
          standards: availableStandards,
          comparison
        };
      })
    );
    
    res.json({
      success: true,
      comparisons
    });
    
  } catch (error) {
    console.error('Multi-topic comparison error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
