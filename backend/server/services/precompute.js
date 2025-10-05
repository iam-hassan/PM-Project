import OpenAI from 'openai';
import dotenv from 'dotenv';
import { supabase } from '../database/db.js';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Common PM topics to pre-compute comparisons for
 */
const COMMON_PM_TOPICS = [
  'Risk Management',
  'Stakeholder Management',
  'Quality Management',
  'Resource Management',
  'Schedule Management',
  'Cost Management',
  'Integration Management',
  'Scope Management',
  'Communication Management',
  'Procurement Management',
  'Change Management',
  'Project Planning',
  'Project Execution',
  'Project Monitoring',
  'Project Closure',
  'Agile Methodology',
  'Waterfall Methodology',
  'Project Governance',
  'Benefits Realization',
  'Team Management'
];

/**
 * Generate and store comparisons for common PM topics
 */
export async function generateCommonComparisons() {
  console.log('Generating comparisons for common PM topics...');
  
  const standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'];
  let totalComparisons = 0;
  
  for (const topicQuery of COMMON_PM_TOPICS) {
    try {
      console.log(`  Comparing: ${topicQuery}...`);
      
      // Get relevant topics for this query from each standard
      const standardsTopics = {};
      
      for (const standard of standards) {
        const { data: matchingTopics } = await supabase
          .from('topics')
          .select('*')
          .eq('standard', standard)
          .textSearch('content_tsv', topicQuery)
          .limit(3);
        
        if (matchingTopics && matchingTopics.length > 0) {
          standardsTopics[standard] = matchingTopics;
        }
      }
      
      const availableStandards = Object.keys(standardsTopics);
      
      if (availableStandards.length < 2) {
        console.log(`    ⏭️  Skipping (not enough standards have content)`);
        continue;
      }
      
      // Generate comparison using AI
      const comparison = await generateTopicComparison(topicQuery, standardsTopics);
      
      // Store in database
      const { error } = await supabase
        .from('topic_comparisons')
        .insert({
          topic_query: topicQuery,
          standards: availableStandards,
          similarities: comparison.similarities || [],
          differences: comparison.differences || [],
          unique_points: comparison.unique_points || [],
          practical_applications: comparison.practical_applications || [],
          summary: comparison.summary,
          related_topic_ids: Object.values(standardsTopics)
            .flat()
            .map(t => t.id)
        });
      
      if (error) {
        console.error(`    ❌ Error storing comparison:`, error);
      } else {
        console.log(`    ✅ Stored comparison for ${availableStandards.length} standards`);
        totalComparisons++;
      }
      
      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error(`    ❌ Error comparing ${topicQuery}:`, error.message);
    }
  }
  
  return { total: totalComparisons };
}

/**
 * Generate comparison using AI (called once during migration)
 */
async function generateTopicComparison(topic, standardsTopics) {
  const prompt = `Compare the following project management standards on the topic of "${topic}":

${Object.entries(standardsTopics).map(([standard, topics]) => `
=== ${standard} ===
${topics.map(t => `Topic: ${t.title}
Description: ${t.description || 'N/A'}
Pages: ${t.page_start}-${t.page_end}
Content: ${t.content.substring(0, 500)}...`).join('\n\n')}
`).join('\n\n')}

Provide a comprehensive comparison with:
1. **Similarities**: Common approaches and shared principles
2. **Differences**: Unique methodologies and varying emphasis
3. **Unique Points**: What each standard uniquely offers
4. **Practical Applications**: Real-world scenarios and recommendations

Return as JSON:
{
  "topic": "${topic}",
  "similarities": [{"point": "...", "standards": ["PMBOK", "ISO21500"], "description": "..."}],
  "differences": [{"aspect": "...", "comparisons": [{"standard": "PMBOK", "approach": "..."}]}],
  "unique_points": [{"standard": "PRINCE2", "point": "...", "value": "..."}],
  "practical_applications": [{"scenario": "...", "recommendations": [{"standard": "...", "approach": "..."}]}],
  "summary": "Overall comparison summary with key takeaways"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4-turbo-preview",
    messages: [
      { role: "system", content: "You are a PM standards expert. Provide detailed, accurate comparisons." },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" },
    temperature: 0.4,
    max_tokens: 3000,
  });

  return JSON.parse(response.choices[0].message.content);
}

/**
 * Generate and store all insights
 */
export async function generateAllInsights() {
  console.log('Generating comprehensive insights...');
  
  let totalInsights = 0;
  const standards = ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'];
  
  // 1. Overall cross-standard insights
  console.log('  Generating overall insights...');
  const overallInsight = await generateOverallInsights(standards);
  await supabase.from('insights').insert({
    insight_type: 'overall',
    data: overallInsight
  });
  totalInsights++;
  
  // 2. Coverage analysis per standard
  console.log('  Generating coverage analysis...');
  for (const standard of standards) {
    const coverageInsight = await generateCoverageInsight(standard);
    await supabase.from('insights').insert({
      insight_type: 'coverage',
      standard,
      data: coverageInsight
    });
    totalInsights++;
  }
  
  // 3. Statistics
  console.log('  Generating statistics...');
  const statsInsight = await generateStatisticsInsight();
  await supabase.from('insights').insert({
    insight_type: 'statistics',
    data: statsInsight
  });
  totalInsights++;
  
  return { total: totalInsights };
}

/**
 * Generate overall insights across all standards
 */
async function generateOverallInsights(standards) {
  const allTopics = {};
  
  for (const standard of standards) {
    const { data } = await supabase
      .from('topics')
      .select('*')
      .eq('standard', standard)
      .is('parent_topic_id', null)
      .limit(20);
    
    allTopics[standard] = data || [];
  }
  
  const prompt = `Analyze these project management standards and provide strategic insights:

${Object.entries(allTopics).map(([std, topics]) => `
${std}: ${topics.length} main topics
Key topics: ${topics.slice(0, 5).map(t => t.title).join(', ')}
Categories: ${[...new Set(topics.map(t => t.category))].join(', ')}
`).join('\n')}

Generate insights covering:
1. Common themes across all standards
2. Complementary aspects
3. Best use cases for each standard
4. Industry trends reflected

Return as JSON with visualization-ready structure.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4-turbo-preview",
    messages: [
      { role: "system", content: "You are a PM expert providing strategic insights." },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" },
    temperature: 0.5,
    max_tokens: 2000,
  });

  return JSON.parse(response.choices[0].message.content);
}

/**
 * Generate coverage insight for a specific standard
 */
async function generateCoverageInsight(standard) {
  const { data: topics } = await supabase
    .from('topics')
    .select('category, title')
    .eq('standard', standard);
  
  const categoryCount = topics.reduce((acc, t) => {
    acc[t.category || 'Other'] = (acc[t.category || 'Other'] || 0) + 1;
    return acc;
  }, {});
  
  return {
    standard,
    total_topics: topics.length,
    coverage_by_category: categoryCount,
    top_categories: Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([cat, count]) => ({ category: cat, count }))
  };
}

/**
 * Generate statistics insight
 */
async function generateStatisticsInsight() {
  const { data: allTopics } = await supabase
    .from('topics')
    .select('standard, category, page_start, page_end, parent_topic_id');
  
  const stats = allTopics.reduce((acc, t) => {
    if (!acc[t.standard]) {
      acc[t.standard] = {
        name: t.standard,
        total_topics: 0,
        total_subtopics: 0,
        page_range: { min: Infinity, max: -Infinity }
      };
    }
    
    if (t.parent_topic_id) {
      acc[t.standard].total_subtopics++;
    } else {
      acc[t.standard].total_topics++;
    }
    
    acc[t.standard].page_range.min = Math.min(acc[t.standard].page_range.min, t.page_start);
    acc[t.standard].page_range.max = Math.max(acc[t.standard].page_range.max, t.page_end);
    
    return acc;
  }, {});
  
  return {
    by_standard: stats,
    overall: {
      total_standards: Object.keys(stats).length,
      total_topics: Object.values(stats).reduce((sum, s) => sum + s.total_topics, 0),
      total_subtopics: Object.values(stats).reduce((sum, s) => sum + s.total_subtopics, 0)
    }
  };
}

export default {
  generateCommonComparisons,
  generateAllInsights
};
