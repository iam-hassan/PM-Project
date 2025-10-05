import express from 'express';
import { supabase } from '../database/db.js';

const router = express.Router();

/**
 * POST /api/process/generate
 * Generate a tailored project process based on scenario using pre-extracted topics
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
    
    // Extract and prioritize keywords from scenario + provided keywords
    const scenarioWords = scenario.toLowerCase().split(/\s+/)
      .filter(word => word.length > 3 && !['project', 'management', 'using', 'with', 'this', 'that', 'will', 'need', 'help', 'want'].includes(word))
      .slice(0, 8);
    
    const allKeywords = [...keywords.map(k => k.toLowerCase()), ...scenarioWords];
    console.log(`🔍 Searching for keywords: ${allKeywords.join(', ')}`);
    
    // Gather relevant topics from selected standards using multiple search strategies
    const relevantTopics = [];
    
    for (const standard of selectedStandards) {
      // Strategy 1: Exact keyword matches (most relevant)
      for (const keyword of allKeywords) {
        const { data: exactMatches } = await supabase
          .from('topics')
          .select(`*`)
          .eq('standard', standard)
          .or(`title.ilike.%${keyword}%,description.ilike.%${keyword}%,content.ilike.%${keyword}%`)
          .limit(3);
        
        if (exactMatches) {
          relevantTopics.push(...exactMatches.map(t => ({ ...t, relevanceScore: 10 })));
        }
      }
      
      // Strategy 2: Full-text search with AND for precision
      const formattedQuery = allKeywords.join(' & ');
      const { data: textMatches } = await supabase
        .from('topics')
        .select(`*`)
        .eq('standard', standard)
        .textSearch('content_tsv', formattedQuery)
        .limit(5);
      
      if (textMatches) {
        relevantTopics.push(...textMatches.map(t => ({ ...t, relevanceScore: 5 })));
      }
    }
    
    // Remove duplicates and sort by relevance
    const uniqueTopics = relevantTopics.reduce((acc, topic) => {
      const existing = acc.find(t => t.id === topic.id);
      if (existing) {
        existing.relevanceScore += topic.relevanceScore;
      } else {
        acc.push(topic);
      }
      return acc;
    }, [])
    .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))
    .slice(0, 15); // Limit to most relevant
    
    if (uniqueTopics.length === 0) {
      return res.status(404).json({
        error: 'No relevant topics found in the selected standards for this scenario'
      });
    }
    
    console.log(`📚 Found ${uniqueTopics.length} relevant topics (sorted by relevance) from ${selectedStandards.length} standards`);
    console.log(`🔝 Top topics: ${uniqueTopics.slice(0, 3).map(t => `${t.title} (${t.relevanceScore})`).join(', ')}`);
    
    // Build process recommendation from topics
    const processPhases = buildProcessFromTopics(uniqueTopics, scenario, allKeywords);
    
    res.json({
      success: true,
      scenario,
      selected_standards: selectedStandards,
      keywords_used: allKeywords,
      topics_analyzed: uniqueTopics.length,
      process: processPhases
    });
    
  } catch (error) {
    console.error('Process generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Build process recommendation from extracted topics (no AI needed at runtime)
 */
function buildProcessFromTopics(topics, scenario, keywords = []) {
  // Group topics by category for analysis
  const groupedByCategory = topics.reduce((acc, topic) => {
    const category = topic.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(topic);
    return acc;
  }, {});
  
  // Create dynamic phases based on found topics
  const phaseTemplates = {
    'Initiation': {
      keywords: ['initiat', 'charter', 'stakeholder', 'scope', 'sponsor', 'business case'],
      objective: 'Establish project foundation and authorization',
      activities: [],
      relevant_topics: []
    },
    'Planning': {
      keywords: ['plan', 'schedule', 'budget', 'resource', 'quality', 'communication', 'procurement'],
      objective: 'Develop comprehensive project management plan',
      activities: [],
      relevant_topics: []
    },
    'Execution': {
      keywords: ['execut', 'implement', 'deliver', 'manage team', 'develop', 'acquire'],
      objective: 'Perform project work to deliver outputs',
      activities: [],
      relevant_topics: []
    },
    'Monitoring & Control': {
      keywords: ['monitor', 'control', 'track', 'risk', 'change', 'performance', 'quality control'],
      objective: 'Track, review, and regulate project progress',
      activities: [],
      relevant_topics: []
    },
    'Closure': {
      keywords: ['close', 'transition', 'lesson', 'final', 'archiv', 'document'],
      objective: 'Finalize project and transition deliverables',
      activities: [],
      relevant_topics: []
    }
  };
  
  // Map each topic to appropriate phase(s) based on content
  topics.forEach(topic => {
    const topicText = `${topic.title} ${topic.description || ''} ${topic.content ? topic.content.substring(0, 200) : ''}`.toLowerCase();
    
    // Calculate relevance score for each phase
    const phaseScores = {};
    Object.keys(phaseTemplates).forEach(phaseName => {
      phaseScores[phaseName] = phaseTemplates[phaseName].keywords.reduce((score, keyword) => {
        return score + (topicText.includes(keyword) ? 1 : 0);
      }, 0);
    });
    
    // Assign to phase with highest score (min 1 match required)
    const bestPhase = Object.keys(phaseScores).reduce((a, b) => 
      phaseScores[a] > phaseScores[b] ? a : b
    );
    
    if (phaseScores[bestPhase] > 0) {
      phaseTemplates[bestPhase].relevant_topics.push({
        title: topic.title,
        standard: topic.standard,
        description: topic.description,
        category: topic.category,
        pages: `${topic.page_start}-${topic.page_end}`,
        id: topic.id
      });
      
      // Generate scenario-specific activities based on topic content and keywords
      if (topic.title) {
        const isHighlyRelevant = keywords.some(keyword => 
          topic.title.toLowerCase().includes(keyword) || 
          (topic.description || '').toLowerCase().includes(keyword)
        );
        
        if (isHighlyRelevant) {
          // For highly relevant topics, create detailed activity with reference
          phaseTemplates[bestPhase].activities.push({
            type: 'detailed_activity',
            title: `Focus on ${topic.title}`,
            description: topic.description || `Key ${topic.title.toLowerCase()} methodology as outlined in ${topic.standard}`,
            reference: {
              standard: topic.standard,
              pages: `${topic.page_start}-${topic.page_end}`,
              topic_id: topic.id,
              topic_title: topic.title
            }
          });
        } else {
          // For less relevant topics, create simple activity with reference
          phaseTemplates[bestPhase].activities.push({
            type: 'simple_activity',
            title: `Consider ${topic.title}`,
            description: `Apply ${topic.title} methodology per ${topic.standard} guidelines`,
            reference: {
              standard: topic.standard,
              pages: `${topic.page_start}-${topic.page_end}`,
              topic_id: topic.id,
              topic_title: topic.title
            }
          });
        }
      }
      
      // Add key points if available and relevant
      if (topic.key_points && Array.isArray(topic.key_points)) {
        const relevantPoints = topic.key_points.filter(point => 
          keywords.some(keyword => point.toLowerCase().includes(keyword))
        ).slice(0, 1);
        
        relevantPoints.forEach(point => {
          phaseTemplates[bestPhase].activities.push({
            type: 'key_point',
            title: `Key Practice: ${point}`,
            description: `Important consideration from ${topic.standard} methodology`,
            reference: {
              standard: topic.standard,
              pages: `${topic.page_start}-${topic.page_end}`,
              topic_id: topic.id,
              topic_title: topic.title
            }
          });
        });
      }
    }
  });
  
  // Filter out empty phases and build final structure
  const activePhases = Object.keys(phaseTemplates)
    .filter(phaseName => phaseTemplates[phaseName].relevant_topics.length > 0)
    .map((phaseName, index) => ({
      phase_number: index + 1,
      name: phaseName,
      objective: phaseTemplates[phaseName].objective,
      activities: phaseTemplates[phaseName].activities.slice(0, 6), // Limit to 6 activities
      relevant_topics: phaseTemplates[phaseName].relevant_topics,
      standards_coverage: [...new Set(phaseTemplates[phaseName].relevant_topics.map(t => t.standard))],
      key_references: phaseTemplates[phaseName].relevant_topics.slice(0, 3).map(t => ({
        title: t.title,
        standard: t.standard,
        pages: `${t.page_start}-${t.page_end}`,
        topic_id: t.id
      }))
    }));
  
  return {
    scenario,
    process_overview: `Custom process based on ${topics.length} relevant topics from ${[...new Set(topics.map(t => t.standard))].join(', ')}`,
    total_phases: activePhases.length,
    phases: activePhases,
    categories_covered: Object.keys(groupedByCategory),
    standards_analyzed: [...new Set(topics.map(t => t.standard))]
  };
}

/**
 * POST /api/process/validate
 * Validate a user-defined process against topics in standards
 */
router.post('/validate', async (req, res) => {
  try {
    const { userProcess, standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'] } = req.body;
    
    if (!userProcess || !userProcess.phases || !Array.isArray(userProcess.phases)) {
      return res.status(400).json({ 
        error: 'User process with phases array is required' 
      });
    }
    
    // For each phase, find supporting topics in standards
    const validation = await Promise.all(
      userProcess.phases.map(async (phase) => {
        const phaseValidation = {
          phase_name: phase.name,
          activities: phase.activities || [],
          validation_results: []
        };
        
        for (const activity of phase.activities) {
          const { data: supportingTopics } = await supabase
            .from('topics')
            .select('standard, title, description, page_start, page_end')
            .textSearch('content_tsv', activity)
            .in('standard', standards)
            .limit(3);
          
          phaseValidation.validation_results.push({
            activity,
            supported_by: (supportingTopics || []).map(t => ({
              standard: t.standard,
              topic: t.title,
              pages: `${t.page_start}-${t.page_end}`,
              description: t.description
            })),
            confidence: supportingTopics && supportingTopics.length > 0 ? 'high' : 'low'
          });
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
        description: 'Agile-based software development with iterative delivery',
        scenario: 'A 6-month software development project with iterative delivery',
        recommended_standards: ['PMBOK', 'ISO21500']
      },
      {
        id: 'construction',
        name: 'Construction Project',
        description: 'Traditional waterfall approach for construction',
        scenario: 'A construction project with strict regulatory requirements',
        recommended_standards: ['PMBOK', 'PRINCE2']
      },
      {
        id: 'research',
        name: 'Research & Development',
        description: 'Exploratory R&D project with uncertain outcomes',
        scenario: 'A research project with multiple experimental phases',
        recommended_standards: ['PMBOK', 'ISO21502']
      },
      {
        id: 'digital-transformation',
        name: 'Digital Transformation',
        description: 'Enterprise-wide digital transformation initiative',
        scenario: 'Large-scale organizational change with technology adoption',
        recommended_standards: ['PMBOK', 'PRINCE2', 'ISO21502']
      },
      {
        id: 'product-launch',
        name: 'Product Launch',
        description: 'New product introduction to market',
        scenario: 'Launching a new product with marketing and distribution',
        recommended_standards: ['PMBOK', 'ISO21500']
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
