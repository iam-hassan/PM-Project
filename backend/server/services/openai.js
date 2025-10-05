import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Generate embedding for text using OpenAI
 */
export async function generateEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-ada-002",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    throw error;
  }
}

/**
 * Semantic search using OpenAI
 */
export async function semanticSearch(query, chunks) {
  try {
    const prompt = `Given the search query: "${query}"
    
Find the most relevant sections from the following project management standards content.
Analyze and rank by relevance.

Content chunks:
${chunks.map((c, i) => `[${i}] Book: ${c.book}, Pages: ${c.start_page}-${c.end_page}\n${c.content.substring(0, 500)}...`).join('\n\n')}

Return a JSON array with the indices of the top 5 most relevant chunks, ranked by relevance, with a brief explanation for each.
Format: [{"index": 0, "relevance_score": 0.95, "reason": "explanation"}]`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: "You are an expert in project management standards including PMBOK, PRINCE2, and ISO standards. Analyze content relevance accurately." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error in semantic search:', error);
    throw error;
  }
}

/**
 * Compare standards on a specific topic using topics data
 */
export async function compareStandards(topic, standardsContent) {
  try {
    const prompt = `Compare the following project management standards on the topic of "${topic}":

${Object.entries(standardsContent).map(([standard, items]) => `
=== ${standard} ===
${items.map(item => {
  // Check if it's a topic or old chunk format
  if (item.title) {
    return `Topic: ${item.title}
Description: ${item.description || 'N/A'}
Pages: ${item.page_start}-${item.page_end}
Content: ${item.content}`;
  } else {
    return `Pages ${item.start_page}-${item.end_page}:\n${item.content}`;
  }
}).join('\n\n')}
`).join('\n\n')}

Provide a comprehensive comparison with:
1. **Similarities**: Common approaches, shared principles, overlapping guidance
2. **Differences**: Unique methodologies, different terminologies, varying emphasis
3. **Unique Points**: What each standard uniquely offers
4. **Deep Links**: Reference specific page ranges and topic titles for each point
5. **Practical Application**: How each standard's approach applies in real scenarios

Return as JSON with this structure:
{
  "topic": "${topic}",
  "similarities": [{"point": "...", "standards": ["PMBOK", "ISO21500"], "references": [{"standard": "PMBOK", "topic": "...", "pages": "10-12"}]}],
  "differences": [{"aspect": "...", "comparisons": [{"standard": "PMBOK", "approach": "...", "topic": "...", "pages": "..."}]}],
  "unique_points": [{"standard": "PRINCE2", "point": "...", "topic": "...", "pages": "..."}],
  "practical_application": [{"scenario": "...", "recommendations": [{"standard": "...", "approach": "..."}]}],
  "summary": "Overall comparison summary with recommendations"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { 
          role: "system", 
          content: "You are an expert analyst specializing in project management standards (PMBOK 7, PRINCE2, ISO 21500, ISO 21502). Provide detailed, accurate, and evidence-based comparisons with practical applications."
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.4,
      max_tokens: 4000,
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error comparing standards:', error);
    throw error;
  }
}

/**
 * Generate insights dashboard data
 */
export async function generateInsights(allStandardsContent) {
  try {
    const prompt = `Analyze all the project management standards content provided and generate comprehensive insights:

${Object.entries(allStandardsContent).map(([standard, info]) => `
=== ${standard} ===
Total chunks: ${info.chunks.length}
Sample content: ${info.chunks.slice(0, 3).map(c => c.content.substring(0, 300)).join('\n')}
`).join('\n\n')}

Generate insights covering:
1. **Overall Themes**: Common themes across all standards
2. **Coverage Analysis**: What each standard emphasizes most
3. **Complementary Aspects**: How standards complement each other
4. **Best Use Cases**: When to use each standard
5. **Key Statistics**: Interesting metrics and patterns

Return as JSON with visualization-friendly structure.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { 
          role: "system", 
          content: "You are a project management expert providing strategic insights on PM standards."
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.5,
      max_tokens: 3000,
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error generating insights:', error);
    throw error;
  }
}

/**
 * Generate tailored project process
 */
export async function generateProjectProcess(scenario, selectedStandards, relevantChunks) {
  try {
    const prompt = `Generate a tailored project management process for the following scenario:

**Scenario**: ${scenario}

**Selected Standards**: ${selectedStandards.join(', ')}

**Relevant Content from Standards**:
${relevantChunks.map(c => `
[${c.book}] Pages ${c.start_page}-${c.end_page}:
${c.content.substring(0, 800)}
`).join('\n\n')}

Create a comprehensive, evidence-based project process including:

1. **Project Phases**: Sequential phases with clear objectives
2. **Key Activities**: Specific activities for each phase with justification
3. **Deliverables**: Expected outputs for each phase
4. **Recommended Practices**: Best practices from the standards
5. **Tailoring Rationale**: Why this approach fits the scenario
6. **Standards References**: Cite specific pages/sections from standards

Return as JSON with this structure:
{
  "scenario": "...",
  "process_overview": "...",
  "phases": [
    {
      "name": "...",
      "objective": "...",
      "activities": ["..."],
      "deliverables": ["..."],
      "practices": ["..."],
      "evidence": [{"standard": "PMBOK", "pages": "...", "quote": "..."}]
    }
  ],
  "tailoring_rationale": "...",
  "risk_considerations": ["..."],
  "success_factors": ["..."]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { 
          role: "system", 
          content: "You are a senior project management consultant expert in PMBOK, PRINCE2, and ISO standards. Generate practical, evidence-based project processes."
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.6,
      max_tokens: 4000,
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error generating project process:', error);
    throw error;
  }
}

/**
 * Extract key topics from content
 */
export async function extractTopics(content) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { 
          role: "system", 
          content: "Extract key project management topics from the content. Return as JSON array of topics."
        },
        { role: "user", content: `Content: ${content.substring(0, 2000)}` }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 500,
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Error extracting topics:', error);
    throw error;
  }
}

export default {
  generateEmbedding,
  semanticSearch,
  compareStandards,
  generateInsights,
  generateProjectProcess,
  extractTopics,
};
