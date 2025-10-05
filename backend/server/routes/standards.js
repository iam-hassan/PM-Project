import express from 'express';
import { supabase } from '../database/db.js';

const router = express.Router();

/**
 * GET /api/standards
 * Get list of all available standards with statistics
 */
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('books')
      .select('book, start_page, end_page, content, chunk_id');
    
    if (error) throw error;
    
    // Calculate statistics per standard
    const stats = data.reduce((acc, chunk) => {
      if (!acc[chunk.book]) {
        acc[chunk.book] = {
          name: chunk.book,
          total_chunks: 0,
          first_page: Infinity,
          last_page: -Infinity,
          total_content_length: 0,
          chunks: []
        };
      }
      acc[chunk.book].total_chunks++;
      acc[chunk.book].first_page = Math.min(acc[chunk.book].first_page, chunk.start_page);
      acc[chunk.book].last_page = Math.max(acc[chunk.book].last_page, chunk.end_page);
      acc[chunk.book].total_content_length += chunk.content.length;
      return acc;
    }, {});
    
    res.json({
      success: true,
      standards: Object.values(stats)
    });
  } catch (error) {
    console.error('Error fetching standards:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:book
 * Get all chunks for a specific standard
 */
router.get('/:book', async (req, res) => {
  try {
    const { book } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const offset = (page - 1) * limit;
    
    const { data, error, count } = await supabase
      .from('books')
      .select('*', { count: 'exact' })
      .eq('book', book)
      .order('start_page', { ascending: true })
      .range(offset, offset + limit - 1);
    
    if (error) throw error;
    
    res.json({
      success: true,
      book,
      chunks: data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        total_pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching standard chunks:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:book/chunk/:chunkId
 * Get specific chunk by ID with navigation context
 */
router.get('/:book/chunk/:chunkId', async (req, res) => {
  try {
    const { book, chunkId } = req.params;
    
    // Get the current chunk
    const { data: currentChunk, error: currentError } = await supabase
      .from('books')
      .select('*')
      .eq('chunk_id', chunkId)
      .single();
    
    if (currentError) throw currentError;
    
    // Get previous chunk
    const { data: previousChunk } = await supabase
      .from('books')
      .select('id, chunk_id, start_page, end_page')
      .eq('book', book)
      .lt('start_page', currentChunk.start_page)
      .order('start_page', { ascending: false })
      .limit(1)
      .single();
    
    // Get next chunk
    const { data: nextChunk } = await supabase
      .from('books')
      .select('id, chunk_id, start_page, end_page')
      .eq('book', book)
      .gt('start_page', currentChunk.start_page)
      .order('start_page', { ascending: true })
      .limit(1)
      .single();
    
    res.json({
      success: true,
      chunk: currentChunk,
      navigation: {
        previous: previousChunk || null,
        next: nextChunk || null
      }
    });
  } catch (error) {
    console.error('Error fetching chunk:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/standards/:book/pages/:startPage/:endPage
 * Get chunks by page range
 */
router.get('/:book/pages/:startPage/:endPage', async (req, res) => {
  try {
    const { book, startPage, endPage } = req.params;
    
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('book', book)
      .gte('start_page', parseInt(startPage))
      .lte('end_page', parseInt(endPage))
      .order('start_page', { ascending: true });
    
    if (error) throw error;
    
    res.json({
      success: true,
      book,
      page_range: { start: parseInt(startPage), end: parseInt(endPage) },
      chunks: data
    });
  } catch (error) {
    console.error('Error fetching chunks by page range:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
