import OpenAI from 'openai';
import dotenv from 'dotenv';
import { supabase } from '../database/db.js';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Extract topics and subtopics from chunk content using AI
 * @param {string} content - The text content to analyze
 * @param {string} standard - The standard name (PMBOK, PRINCE2, etc.)
 * @param {number} startPage - Starting page number
 * @param {number} endPage - Ending page number
 * @returns {Promise<Array>} Array of topics with subtopics
 */
export async function extractTopicsFromContent(content, standard, startPage, endPage) {
  try {
    const prompt = `Analyze the following project management standard content and extract structured topics and subtopics.

**Standard**: ${standard}
**Pages**: ${startPage}-${endPage}

**Content**:
${content}

Extract and structure the information as follows:
1. Identify main topics (major concepts, processes, or knowledge areas)
2. For each main topic, identify subtopics (specific techniques, methods, or detailed concepts)
3. Provide a brief description for each topic/subtopic
4. Categorize topics (e.g., "Process", "Principle", "Tool", "Technique", "Knowledge Area")

Return JSON:
{
  "topics": [
    {
      "title": "Topic name",
      "description": "Brief description",
      "category": "Category",
      "content": "Relevant content excerpt (200-500 words)",
      "subtopics": [
        {
          "title": "Subtopic name",
          "description": "Brief description",
          "content": "Specific content for this subtopic"
        }
      ]
    }
  ]
}

Be specific and extract actual PM concepts, not generic sections like "Introduction" or "Table of Contents".`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { 
          role: "system", 
          content: "You are an expert in project management standards (PMBOK, PRINCE2, ISO 21500, ISO 21502). Extract structured, meaningful topics and subtopics from content, focusing on PM concepts, processes, techniques, and knowledge areas."
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 3000,
    });

    const result = JSON.parse(response.choices[0].message.content);
    
    // Enrich with metadata
    return result.topics.map(topic => ({
      ...topic,
      standard,
      page_start: startPage,
      page_end: endPage
    }));
  } catch (error) {
    console.error('Error extracting topics from content:', error);
    throw error;
  }
}

/**
 * Process all chunks and extract topics into database
 * @param {string} standard - Optional: process only specific standard
 */
export async function processChunksToTopics(standard = null) {
  try {
    console.log(`🔄 Processing chunks to extract topics${standard ? ` for ${standard}` : ''}...`);
    
    let query = supabase
      .from('books')
      .select('*')
      .order('start_page', { ascending: true });
    
    if (standard) {
      query = query.eq('book', standard);
    }
    
    const { data: chunks, error } = await query;
    
    if (error) throw error;
    
    console.log(`📚 Found ${chunks.length} chunks to process`);
    
    let totalTopics = 0;
    let totalSubtopics = 0;
    
    // Process in batches to avoid rate limits
    const batchSize = 5;
    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      
      console.log(`Processing batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(chunks.length/batchSize)}...`);
      
      await Promise.all(batch.map(async (chunk) => {
        try {
          // Skip if content is too short or likely not meaningful
          if (chunk.content.length < 200) {
            console.log(`⏭️  Skipping short chunk: ${chunk.chunk_id}`);
            return;
          }
          
          const topics = await extractTopicsFromContent(
            chunk.content,
            chunk.book,
            chunk.start_page,
            chunk.end_page
          );
          
          // Insert topics into database
          for (const topic of topics) {
            const { data: insertedTopic, error: topicError } = await supabase
              .from('topics')
              .insert({
                standard: topic.standard,
                title: topic.title,
                description: topic.description,
                category: topic.category,
                page_start: topic.page_start,
                page_end: topic.page_end,
                content: topic.content,
                metadata: {
                  source_chunk_id: chunk.chunk_id,
                  extracted_at: new Date().toISOString()
                }
              })
              .select()
              .single();
            
            if (topicError) {
              console.error(`Error inserting topic "${topic.title}":`, topicError);
              continue;
            }
            
            totalTopics++;
            
            // Insert subtopics if any
            if (topic.subtopics && topic.subtopics.length > 0) {
              for (const subtopic of topic.subtopics) {
                const { error: subtopicError } = await supabase
                  .from('topics')
                  .insert({
                    standard: topic.standard,
                    title: subtopic.title,
                    description: subtopic.description,
                    category: topic.category,
                    page_start: topic.page_start,
                    page_end: topic.page_end,
                    content: subtopic.content,
                    parent_topic_id: insertedTopic.id,
                    metadata: {
                      source_chunk_id: chunk.chunk_id,
                      parent_topic: topic.title,
                      extracted_at: new Date().toISOString()
                    }
                  });
                
                if (subtopicError) {
                  console.error(`Error inserting subtopic "${subtopic.title}":`, subtopicError);
                } else {
                  totalSubtopics++;
                }
              }
            }
          }
          
          console.log(`✅ Processed ${chunk.chunk_id}: ${topics.length} topics extracted`);
        } catch (chunkError) {
          console.error(`Error processing chunk ${chunk.chunk_id}:`, chunkError);
        }
      }));
      
      // Rate limiting delay
      if (i + batchSize < chunks.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    console.log(`✅ Processing complete! Extracted ${totalTopics} topics and ${totalSubtopics} subtopics`);
    
    return { totalTopics, totalSubtopics };
  } catch (error) {
    console.error('Error processing chunks to topics:', error);
    throw error;
  }
}

/**
 * Get topics with optional filtering
 */
export async function getTopics(filters = {}) {
  try {
    let query = supabase
      .from('topics')
      .select(`
        *,
        subtopics:topics!parent_topic_id(*)
      `)
      .is('parent_topic_id', null)  // Only get main topics
      .order('page_start', { ascending: true });
    
    if (filters.standard) {
      query = query.eq('standard', filters.standard);
    }
    
    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    
    if (filters.search) {
      query = query.textSearch('content_tsv', filters.search);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error getting topics:', error);
    throw error;
  }
}

/**
 * Search topics using AI-enhanced semantic search
 */
export async function searchTopicsWithAI(query, standards = []) {
  try {
    // First, get topics matching the search
    let dbQuery = supabase
      .from('topics')
      .select('*')
      .textSearch('content_tsv', query)
      .limit(20);
    
    if (standards.length > 0) {
      dbQuery = dbQuery.in('standard', standards);
    }
    
    const { data: matchingTopics, error } = await dbQuery;
    
    if (error) throw error;
    
    if (matchingTopics.length === 0) {
      return { results: [], ai_enhanced: false };
    }
    
    // Use AI to re-rank and provide relevance scores
    const prompt = `Given the search query: "${query}"

Analyze these project management topics and rank them by relevance:

${matchingTopics.map((t, i) => `[${i}] ${t.standard} - ${t.title}
Description: ${t.description}
Content: ${t.content.substring(0, 300)}...
`).join('\n\n')}

Return JSON with ranked results and reasoning:
{
  "results": [
    {
      "index": 0,
      "relevance_score": 0.95,
      "reason": "Why this is relevant",
      "key_points": ["Point 1", "Point 2"]
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: "You are a PM standards expert. Analyze topic relevance accurately." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const aiResults = JSON.parse(response.choices[0].message.content);
    
    // Merge AI results with original data
    const rankedTopics = aiResults.results.map(result => ({
      ...matchingTopics[result.index],
      ai_relevance_score: result.relevance_score,
      ai_reason: result.reason,
      ai_key_points: result.key_points
    }));

    return {
      results: rankedTopics,
      ai_enhanced: true,
      total: rankedTopics.length
    };
  } catch (error) {
    console.error('Error in AI topic search:', error);
    throw error;
  }
}

export default {
  extractTopicsFromContent,
  processChunksToTopics,
  getTopics,
  searchTopicsWithAI
};
