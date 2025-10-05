import express from 'express';
import { supabase } from '../database/db.js';
import pool from '../database/db.js';
import { generateProjectProcess } from '../services/openai.js';

const router = express.Router();

/**
 * POST /api/process/generate
 * Generate a tailored project process based on scenario
 */
router.post('/generate', async (req, res) => {
  try {
    const { 
      scenario, 
      selectedStandards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'],
      keywords = []
    } = req.body;
    
    if (!scenario || scenario.trim().length === 0) {
      return res.status(400).json({ error: 'Scenario description is required' });
    }
    
    console.log(`🎯 Generating project process for scenario: "${scenario.substring(0, 100)}..."`);
    
    // Extract relevant keywords from scenario + provided keywords
    const searchTerms = [
      ...keywords,
      ...scenario.split(/\s+/).filter(word => word.length > 4).slice(0, 10)
    ].join(' ');
    
    // Gather relevant content from selected standards
    const relevantChunks = [];
    const client = await pool.connect();
    
    try {
      for (const standard of selectedStandards) {
        const result = await client.query(`
          SELECT *, 
                 ts_rank(content_tsv, plainto_tsquery('english', $1)) as rank
          FROM books
          WHERE book = $2 AND content_tsv @@ plainto_tsquery('english', $1)
          ORDER BY rank DESC
          LIMIT 8
        `, [searchTerms, standard]);
        
        relevantChunks.push(...result.rows);
      }
    } finally {
      client.release();
    }
    
    if (relevantChunks.length === 0) {
      return res.status(404).json({
        error: 'No relevant content found in the selected standards for this scenario'
      });
    }
    
    console.log(`📚 Found ${relevantChunks.length} relevant chunks from ${selectedStandards.length} standards`);
    
    // Generate tailored process using OpenAI
    const processRecommendation = await generateProjectProcess(
      scenario,
      selectedStandards,
      relevantChunks
    );
    
    res.json({
      success: true,
      scenario,
      selected_standards: selectedStandards,
      relevant_chunks_analyzed: relevantChunks.length,
      process: processRecommendation
    });
    
  } catch (error) {
    console.error('Process generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/process/validate
 * Validate a user-defined process against standards
 */
router.post('/validate', async (req, res) => {
  try {
    const { userProcess, standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'] } = req.body;
    
    if (!userProcess || !userProcess.phases || !Array.isArray(userProcess.phases)) {
      return res.status(400).json({ 
        error: 'User process with phases array is required' 
      });
    }
    
    // For each phase, find supporting evidence in standards
    const validation = await Promise.all(
      userProcess.phases.map(async (phase) => {
        const phaseValidation = {
          phase_name: phase.name,
          activities: phase.activities || [],
          validation_results: []
        };
        
        const client = await pool.connect();
        try {
          for (const activity of phase.activities) {
            const result = await client.query(`
              SELECT book, chunk_id, start_page, end_page,
                     ts_headline('english', content, plainto_tsquery('english', $1),
                       'MaxWords=30') as evidence
              FROM books
              WHERE content_tsv @@ plainto_tsquery('english', $1)
              ORDER BY ts_rank(content_tsv, plainto_tsquery('english', $1)) DESC
              LIMIT 3
            `, [activity]);
            
            phaseValidation.validation_results.push({
              activity,
              supported_by: result.rows.map(r => ({
                standard: r.book,
                chunk_id: r.chunk_id,
                pages: `${r.start_page}-${r.end_page}`,
                evidence: r.evidence
              })),
              confidence: result.rows.length > 0 ? 'high' : 'low'
            });
          }
        } finally {
          client.release();
        }
        
        return phaseValidation;
      })
    );
    
    res.json({
      success: true,
      validation
    });
    
  } catch (error) {
    console.error('Process validation error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/process/templates
 * Get pre-built process templates for common project types
 */
router.get('/templates', async (req, res) => {
  try {
    const templates = [
      {
        id: 'software-dev',
        name: 'Software Development Project',
        description: 'Agile-based software development with quality gates',
        scenario: 'A 6-month software development project with iterative delivery'
      },
      {
        id: 'construction',
        name: 'Construction Project',
        description: 'Traditional waterfall approach for construction',
        scenario: 'A construction project with strict regulatory requirements'
      },
      {
        id: 'research',
        name: 'Research & Development',
        description: 'Exploratory R&D project with uncertain outcomes',
        scenario: 'A research project with multiple experimental phases'
      },
      {
        id: 'digital-transformation',
        name: 'Digital Transformation',
        description: 'Enterprise-wide digital transformation initiative',
        scenario: 'Large-scale organizational change with technology adoption'
      },
      {
        id: 'product-launch',
        name: 'Product Launch',
        description: 'New product introduction to market',
        scenario: 'Launching a new product with marketing and distribution'
      }
    ];
    
    res.json({
      success: true,
      templates
    });
    
  } catch (error) {
    console.error('Templates error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
