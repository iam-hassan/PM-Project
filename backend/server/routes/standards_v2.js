import express from 'express';
import { supabase } from '../database/db.js';
import { getTopics } from '../services/topicExtraction.js';

const router = express.Router();

/**
 * GET /api/standards
 * Get list of all available standards with statistics
 */
router.get('/', async (req, res) => {
  try {
    // Get all main topics (not subtopics)
    const { data: allTopics, error } = await supabase
      .from('topics')
      .select('standard, category, page_start, page_end')
      .is('parent_topic_id', null);
    
    if (error) throw error;
    
    // Calculate statistics per standard
    const stats = allTopics.reduce((acc, topic) => {
      if (!acc[topic.standard]) {
        acc[topic.standard] = {
          name: topic.standard,
          total_topics: 0,
          categories: new Set(),
          first_page: Infinity,
          last_page: -Infinity
        };
      }
      acc[topic.standard].total_topics++;
      if (topic.category) acc[topic.standard].categories.add(topic.category);
      acc[topic.standard].first_page = Math.min(acc[topic.standard].first_page, topic.page_start);
      acc[topic.standard].last_page = Math.max(acc[topic.standard].last_page, topic.page_end);
      return acc;
    }, {});
    
    // Convert Set to Array for JSON serialization
    const formattedStats = Object.values(stats).map(stat => ({
      ...stat,
      categories: Array.from(stat.categories)
    }));
    
    res.json({
      success: true,
      standards: formattedStats
    });
  } catch (error) {
    console.error('Error fetching standards:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:standard
 * Get all topics for a specific standard
 */
router.get('/:standard', async (req, res) => {
  try {
    const { standard } = req.params;
    const { page = 1, limit = 20, category } = req.query;
    
    const offset = (page - 1) * limit;
    
    let query = supabase
      .from('topics')
      .select(`
        *,
        subtopics:topics!parent_topic_id(*)
      `, { count: 'exact' })
      .eq('standard', standard)
      .is('parent_topic_id', null)
      .order('page_start', { ascending: true })
      .range(offset, offset + parseInt(limit) - 1);
    
    if (category) {
      query = query.eq('category', category);
    }
    
    const { data, error, count } = await query;
    
    if (error) throw error;
    
    res.json({
      success: true,
      standard,
      topics: data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        total_pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching standard topics:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:standard/topic/:topicId
 * Get specific topic by ID with navigation context
 */
router.get('/:standard/topic/:topicId', async (req, res) => {
  try {
    const { standard, topicId } = req.params;
    
    // Get the current topic with subtopics
    const { data: currentTopic, error: currentError } = await supabase
      .from('topics')
      .select(`
        *,
        subtopics:topics!parent_topic_id(*)
      `)
      .eq('id', topicId)
      .single();
    
    if (currentError) throw currentError;
    
    // Get previous topic
    const { data: previousTopic } = await supabase
      .from('topics')
      .select('id, title, page_start, page_end')
      .eq('standard', standard)
      .is('parent_topic_id', null)
      .lt('page_start', currentTopic.page_start)
      .order('page_start', { ascending: false })
      .limit(1)
      .single();
    
    // Get next topic
    const { data: nextTopic } = await supabase
      .from('topics')
      .select('id, title, page_start, page_end')
      .eq('standard', standard)
      .is('parent_topic_id', null)
      .gt('page_start', currentTopic.page_start)
      .order('page_start', { ascending: true })
      .limit(1)
      .single();
    
    res.json({
      success: true,
      topic: currentTopic,
      navigation: {
        previous: previousTopic || null,
        next: nextTopic || null
      }
    });
  } catch (error) {
    console.error('Error fetching topic:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:standard/pages/:startPage/:endPage
 * Get topics by page range
 */
router.get('/:standard/pages/:startPage/:endPage', async (req, res) => {
  try {
    const { standard, startPage, endPage } = req.params;
    
    const { data, error } = await supabase
      .from('topics')
      .select(`
        *,
        subtopics:topics!parent_topic_id(*)
      `)
      .eq('standard', standard)
      .gte('page_start', parseInt(startPage))
      .lte('page_end', parseInt(endPage))
      .order('page_start', { ascending: true });
    
    if (error) throw error;
    
    res.json({
      success: true,
      standard,
      page_range: { start: parseInt(startPage), end: parseInt(endPage) },
      topics: data
    });
  } catch (error) {
    console.error('Error fetching topics by page range:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:standard/categories
 * Get all categories for a specific standard
 */
router.get('/:standard/categories', async (req, res) => {
  try {
    const { standard } = req.params;
    
    const { data, error } = await supabase
      .from('topics')
      .select('category')
      .eq('standard', standard)
      .is('parent_topic_id', null)
      .not('category', 'is', null);
    
    if (error) throw error;
    
    const categories = [...new Set(data.map(t => t.category))];
    
    // Get count for each category
    const categoryCounts = await Promise.all(
      categories.map(async (category) => {
        const { count } = await supabase
          .from('topics')
          .select('*', { count: 'exact', head: true })
          .eq('standard', standard)
          .eq('category', category)
          .is('parent_topic_id', null);
        
        return { category, count };
      })
    );
    
    res.json({
      success: true,
      standard,
      categories: categoryCounts
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:book/chunk/:chunkId
 * BACKWARD COMPATIBILITY: Map old chunk requests to new topic-based system
 * This endpoint handles both old chunk IDs and new topic IDs
 */
router.get('/:book/chunk/:chunkId', async (req, res) => {
  try {
    const { book, chunkId } = req.params;
    
    // Check if chunkId is a UUID (topic ID) or a chunk_id string
    const isTopicId = chunkId.includes('-') && chunkId.length > 30;
    
    let topics;
    let error;
    
    if (isTopicId) {
      // It's a topic ID - get the topic directly
      const result = await supabase
        .from('topics')
        .select(`
          *,
          subtopics:topics!parent_topic_id(*)
        `)
        .eq('id', chunkId)
        .single();
      
      error = result.error;
      topics = result.data ? [result.data] : [];
    } else {
      // It's an old chunk ID - search by metadata
      const result = await supabase
        .from('topics')
        .select(`
          *,
          subtopics:topics!parent_topic_id(*)
        `)
        .eq('standard', book)
        .contains('metadata', { source_chunk_id: chunkId })
        .order('page_start', { ascending: true });
      
      error = result.error;
      topics = result.data || [];
    }
    
    if (error) throw error;
    
    if (!topics || topics.length === 0) {
      return res.status(404).json({ 
        error: 'Content not found',
        message: 'No content found for this ID. It may have been migrated to the topic-based system.'
      });
    }
    
    // Get navigation (previous and next chunks)
    const currentPageStart = topics[0].page_start;
    
    const { data: prevTopic } = await supabase
      .from('topics')
      .select('id, title, page_start')
      .eq('standard', book)
      .lt('page_start', currentPageStart)
      .is('parent_topic_id', null)
      .order('page_start', { ascending: false })
      .limit(1)
      .single();
    
    const { data: nextTopic } = await supabase
      .from('topics')
      .select('id, title, page_start')
      .eq('standard', book)
      .gt('page_start', currentPageStart)
      .is('parent_topic_id', null)
      .order('page_start', { ascending: true })
      .limit(1)
      .single();
    
    // Format response to match old chunk structure for compatibility
    res.json({
      success: true,
      chunk: {
        chunk_id: chunkId,
        book: book,
        start_page: topics[0].page_start,
        end_page: topics[topics.length - 1].page_end,
        content: topics.map(t => 
          `**${t.title}**\n\n${t.description}\n\n${t.content}\n\n${
            t.subtopics ? t.subtopics.map(st => 
              `  - **${st.title}**: ${st.description || ''}\n    ${st.content || ''}`
            ).join('\n\n') : ''
          }`
        ).join('\n\n---\n\n'),
        // Include topics for migration reference
        _migrated: true,
        _topics: topics
      },
      navigation: {
        previous: prevTopic ? { id: prevTopic.id, title: prevTopic.title } : null,
        next: nextTopic ? { id: nextTopic.id, title: nextTopic.title } : null
      }
    });
  } catch (error) {
    console.error('Error fetching chunk (compatibility mode):', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
