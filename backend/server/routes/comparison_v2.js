import express from 'express';
import { supabase } from '../database/db.js';

const router = express.Router();

/**
 * Helper function to find common words across topic titles
 */
function findCommonWords(titles) {
  const wordCount = {};
  const stopWords = ['the', 'and', 'or', 'of', 'in', 'to', 'for', 'a', 'an', 'is', 'are', 'with', 'on', 'at'];
  
  titles.forEach(title => {
    const words = title.split(/\s+/).filter(word => 
      word.length > 2 && !stopWords.includes(word.toLowerCase())
    );
    words.forEach(word => {
      const cleanWord = word.toLowerCase().replace(/[^\w]/g, '');
      wordCount[cleanWord] = (wordCount[cleanWord] || 0) + 1;
    });
  });
  
  return Object.keys(wordCount)
    .filter(word => wordCount[word] > 1)
    .sort((a, b) => wordCount[b] - wordCount[a]);
}

/**
 * POST /api/comparison
 * Get pre-computed comparison from database (FAST - no AI calls at runtime)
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
    
    // If no exact match, try fuzzy match
    if (error || !comparison) {
      console.log('  No exact match, searching similar topics...');
      
      const { data: similarComparisons } = await supabase
        .from('topic_comparisons')
        .select('*')
        .ilike('topic_query', `%${topic}%`)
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
        // Try both full-text search and title/content search
        let { data: matchingTopics } = await supabase
          .from('topics')
          .select('id, standard, title, description, page_start, page_end')
          .eq('standard', standard)
          .or(`title.ilike.%${topic}%,description.ilike.%${topic}%,content.ilike.%${topic}%`)
          .limit(3);
        
        // If no results with ilike, try text search with formatted query
        if (!matchingTopics || matchingTopics.length === 0) {
          const formattedQuery = topic.trim().split(/\s+/).join(' & ');
          const result = await supabase
            .from('topics')
            .select('id, standard, title, description, page_start, page_end')
            .eq('standard', standard)
            .textSearch('content_tsv', formattedQuery)
            .limit(3);
          matchingTopics = result.data;
        }
        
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
      
      // Create detailed comparison structure from found topics
      const topicsByStandard = {};
      availableStandards.forEach(std => {
        topicsByStandard[std] = standardsTopics[std];
      });
      
      // Find common themes across standards
      const allTitles = Object.values(standardsTopics).flat().map(t => t.title.toLowerCase());
      const commonWords = findCommonWords(allTitles);
      
      // Generate similarities based on common concepts with detailed analysis
      const similarities = commonWords.slice(0, 3).map(word => {
        const relevantTopicsByStd = {};
        availableStandards.forEach(std => {
          const topics = standardsTopics[std].filter(t => 
            t.title.toLowerCase().includes(word) || (t.description || '').toLowerCase().includes(word)
          );
          if (topics.length > 0) relevantTopicsByStd[std] = topics;
        });
        
        const involvedStandards = Object.keys(relevantTopicsByStd);
        if (involvedStandards.length <= 1) return null;
        
        // Create detailed description based on actual topic content
        const topicExamples = involvedStandards.map(std => {
          const topic = relevantTopicsByStd[std][0];
          return `${std} addresses this through "${topic.title}"${topic.description ? `: ${topic.description.substring(0, 100)}...` : ''}`;
        }).join(' ');
        
        return {
          aspect: `Common ${word.charAt(0).toUpperCase() + word.slice(1)} Emphasis`,
          description: `All selected standards recognize ${word} as a critical aspect of ${topic}. ${topicExamples}`,
          standards: involvedStandards,
          references: involvedStandards.map(std => {
            const topicRef = relevantTopicsByStd[std][0];
            return {
              standard: std,
              chunk_id: topicRef.id,
              pages: `${topicRef.page_start}-${topicRef.page_end}`,
              title: topicRef.title,
              description: topicRef.description || ''
            };
          })
        };
      }).filter(Boolean);
      
      // Generate differences based on unique approaches with detailed analysis
      const differences = [{
        aspect: `${topic} Implementation Approaches`,
        description: `Each standard takes a distinct approach to implementing ${topic}, reflecting their unique methodological frameworks.`,
        comparisons: availableStandards.map(standard => {
          const topics = standardsTopics[standard];
          const keyTopics = topics.slice(0, 3);
          
          // Create detailed approach description
          const approachDetails = keyTopics.map(t => 
            `"${t.title}"${t.description ? ` - ${t.description.substring(0, 80)}...` : ''}`
          ).join('; ');
          
          return {
            standard,
            approach: `${standard} emphasizes ${keyTopics.length} key areas: ${keyTopics.map(t => t.title).join(', ')}`,
            details: `Detailed focus areas: ${approachDetails}`,
            pages: topics.map(t => `${t.page_start}-${t.page_end}`).join(', '),
            references: keyTopics.map(t => ({
              standard,
              chunk_id: t.id,
              title: t.title,
              description: t.description,
              pages: `${t.page_start}-${t.page_end}`
            }))
          };
        })
      }];
      
      // Generate unique points with actual content
      const unique_points = Object.values(standardsTopics).flat()
        .slice(0, 4)
        .map(topic => ({
          standard: topic.standard,
          point: `${topic.title}: ${topic.description || 'Specific approach to ' + topic.title}`,
          details: topic.content ? topic.content.substring(0, 200) + '...' : topic.description,
          chunk_id: topic.id,
          pages: `${topic.page_start}-${topic.page_end}`
        }));
      
      const basicComparison = {
        similarities,
        differences,
        unique_points,
        summary: `Analyzed ${Object.values(standardsTopics).flat().length} topics across ${availableStandards.length} standards. ${availableStandards.join(', ')} each provide distinct perspectives on ${topic}.`,
        topic_distribution: availableStandards.map(std => ({
          standard: std,
          topic_count: standardsTopics[std].length,
          key_topics: standardsTopics[std].slice(0, 2).map(t => t.title)
        }))
      };

      return res.json({
        success: true,
        topic,
        standards: availableStandards,
        comparison: basicComparison,
        from_cache: false,
        message: 'Basic comparison generated from available topics'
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
      from_cache: true,
      created_at: comparison.created_at
    });
    
  } catch (error) {
    console.error('Comparison error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/comparison/available
 * Get list of all available pre-computed comparisons
 */
router.get('/available', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('topic_comparisons')
      .select('topic_query, standards, created_at')
      .order('topic_query', { ascending: true });
    
    if (error) throw error;
    
    res.json({
      success: true,
      total: data.length,
      comparisons: data
    });
    
  } catch (error) {
    console.error('Error fetching available comparisons:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/comparison/multi-topic
 * Get comparisons for multiple topics at once
 */
router.post('/multi-topic', async (req, res) => {
  try {
    const { topics, standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'] } = req.body;
    
    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ error: 'Topics array is required' });
    }
    
    const comparisons = await Promise.all(
      topics.map(async (topic) => {
        // Try to find pre-computed comparison
        const { data: comparison } = await supabase
          .from('topic_comparisons')
          .select('*')
          .eq('topic_query', topic)
          .single();
        
        if (comparison) {
          return {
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
          };
        }
        
        // If no pre-computed comparison, return null
        return {
          topic,
          comparison: null,
          message: 'No pre-computed comparison available'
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

/**
 * GET /api/comparison/history
 * Get recent comparison queries (from topic_comparisons table)
 */
router.get('/history', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const { data, error } = await supabase
      .from('topic_comparisons')
      .select('id, topic_query, standards, created_at')
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));
    
    if (error) throw error;
    
    res.json({
      success: true,
      history: data.map(item => ({
        id: item.id,
        topic: item.topic_query,
        standards: item.standards,
        timestamp: item.created_at
      }))
    });
    
  } catch (error) {
    console.error('Error fetching comparison history:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
