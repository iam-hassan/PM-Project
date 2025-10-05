import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const supabase = createClient(
  process.env.SUPABASE_URL || 'https://faufspbhhmvihvevmenb.supabase.co',
  process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZhdWZzcGJoaG12aWh2ZXZtZW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ4MDEwMzAsImV4cCI6MjA1MDM3NzAzMH0.7DdLjTFaQnd8FK6-0LJJZgNfJIxbRJr7UJYQE0Dl0QQ'
);

// Get all reading history
router.get('/', async (req, res) => {
  try {
    const { data: history, error } = await supabase
      .from('reading_history')
      .select('*')
      .order('read_at', { ascending: false })
      .limit(50); // Limit to last 50 items

    if (error) {
      console.error('Error fetching reading history:', error);
      return res.status(500).json({ error: 'Failed to fetch reading history' });
    }

    // Format response to match frontend expectations (convert hash back to string)
    const formattedHistory = (history || []).map(item => ({
      id: item.id,
      title: item.title,
      standard: item.standard,
      topicId: item.topic_id.toString(), // Convert back to string for frontend
      timestamp: item.read_at
    }));

    res.json({ history: formattedHistory });
  } catch (error) {
    console.error('Error in GET /reading-history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add new reading history item
router.post('/', async (req, res) => {
  try {
    const { title, standard, topicId } = req.body;

    // Check if this topic is already in history (to update timestamp)
    const { data: existing } = await supabase
      .from('reading_history')
      .select('id')
      .eq('topic_id', topicId)
      .single();

    if (existing) {
      // Update existing record with new timestamp
      const { data: updated, error } = await supabase
        .from('reading_history')
        .update({ read_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating reading history:', error);
        return res.status(500).json({ error: 'Failed to update reading history' });
      }

      const formattedItem = {
        id: updated.id,
        title: updated.title,
        standard: updated.standard,
        topicId: updated.topic_id,
        timestamp: updated.read_at
      };

      return res.json(formattedItem);
    }

    // Insert new reading history item
    const { data: historyItem, error } = await supabase
      .from('reading_history')
      .insert({
        title,
        standard,
        topic_id: topicId,
        read_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating reading history:', error);
      return res.status(500).json({ error: 'Failed to create reading history' });
    }

    // Format response to match frontend expectations
    const formattedItem = {
      id: historyItem.id,
      title: historyItem.title,
      standard: historyItem.standard,
      topicId: historyItem.topic_id,
      timestamp: historyItem.read_at
    };

    res.status(201).json(formattedItem);
  } catch (error) {
    console.error('Error in POST /reading-history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete reading history item
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('reading_history')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting reading history:', error);
      return res.status(500).json({ error: 'Failed to delete reading history' });
    }

    res.json({ message: 'Reading history item deleted successfully' });
  } catch (error) {
    console.error('Error in DELETE /reading-history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clear all reading history
router.delete('/', async (req, res) => {
  try {
    const { error } = await supabase
      .from('reading_history')
      .delete()
      .neq('id', 0); // Delete all records

    if (error) {
      console.error('Error clearing reading history:', error);
      return res.status(500).json({ error: 'Failed to clear reading history' });
    }

    res.json({ message: 'Reading history cleared successfully' });
  } catch (error) {
    console.error('Error in DELETE /reading-history (clear all):', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get reading history by standard
router.get('/by-standard/:standard', async (req, res) => {
  try {
    const { standard } = req.params;

    const { data: history, error } = await supabase
      .from('reading_history')
      .select('*')
      .eq('standard', standard)
      .order('read_at', { ascending: false });

    if (error) {
      console.error('Error fetching reading history by standard:', error);
      return res.status(500).json({ error: 'Failed to fetch reading history' });
    }

    const formattedHistory = (history || []).map(item => ({
      id: item.id,
      title: item.title,
      standard: item.standard,
      topicId: item.topic_id,
      timestamp: item.read_at
    }));

    res.json({ history: formattedHistory });
  } catch (error) {
    console.error('Error in GET /reading-history/by-standard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;