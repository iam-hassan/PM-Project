import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://faufspbhhmvihvevmenb.supabase.co',
  process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhdWZzcGJoaG12aWh2ZXZtZW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ4MDEwMzAsImV4cCI6MjA1MDM3NzAzMH0.7DdLjTFaQnd8FK6-0LJJZgNfJIxbRJr7UJYQE0Dl0QQ'
);

// Get all bookmarks
router.get('/', async (req, res) => {
  try {
    const { data: bookmarks, error } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching bookmarks:', error);
      return res.status(500).json({ error: 'Failed to fetch bookmarks' });
    }

    res.json({ bookmarks: bookmarks || [] });
  } catch (error) {
    console.error('Error in GET /bookmarks:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new bookmark
router.post('/', async (req, res) => {
  try {
    const { title, standard, section, content, topicId } = req.body;

    // Check if bookmark already exists
    const { data: existingBookmark } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('topic_id', topicId)
      .single();

    if (existingBookmark) {
      return res.status(400).json({ error: 'Bookmark already exists' });
    }

    // Insert new bookmark
    const { data: bookmark, error } = await supabase
      .from('bookmarks')
      .insert({
        title,
        standard,
        section,
        content,
        topic_id: topicId,
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    if (error) {
      console.error('Error creating bookmark:', error);
      return res.status(500).json({ error: 'Failed to create bookmark' });
    }

    // Format response to match frontend expectations
    const formattedBookmark = {
      id: bookmark.id,
      title: bookmark.title,
      standard: bookmark.standard,
      section: bookmark.section,
      content: bookmark.content,
      topicId: bookmark.topic_id,
      timestamp: bookmark.created_at
    };

    res.status(201).json(formattedBookmark);
  } catch (error) {
    console.error('Error in POST /bookmarks:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete bookmark
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting bookmark:', error);
      return res.status(500).json({ error: 'Failed to delete bookmark' });
    }

    res.json({ message: 'Bookmark deleted successfully' });
  } catch (error) {
    console.error('Error in DELETE /bookmarks:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get bookmarks by standard
router.get('/by-standard/:standard', async (req, res) => {
  try {
    const { standard } = req.params;

    const { data: bookmarks, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('standard', standard)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching bookmarks by standard:', error);
      return res.status(500).json({ error: 'Failed to fetch bookmarks' });
    }

    res.json({ bookmarks: bookmarks || [] });
  } catch (error) {
    console.error('Error in GET /bookmarks/by-standard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;