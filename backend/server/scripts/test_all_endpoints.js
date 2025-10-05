const BASE_URL = 'http://localhost:5000/api';

async function testAllEndpoints() {
  console.log('🧪 COMPREHENSIVE API TEST - ALL FRONTEND ENDPOINTS\n');
  console.log('='.repeat(80));
  
  const results = {
    passed: [],
    failed: []
  };
  
  // Test helper
  const test = async (name, endpoint, options = {}) => {
    try {
      const url = `${BASE_URL}${endpoint}`;
      const res = await fetch(url, options);
      const data = await res.json();
      
      if (res.status >= 200 && res.status < 300) {
        console.log(`✅ ${name}`);
        console.log(`   Status: ${res.status}`);
        results.passed.push(name);
        return { success: true, data, status: res.status };
      } else {
        console.log(`❌ ${name}`);
        console.log(`   Status: ${res.status}`);
        console.log(`   Error: ${data.error || data.message || 'Unknown'}`);
        results.failed.push({ name, status: res.status, error: data });
        return { success: false, data, status: res.status };
      }
    } catch (error) {
      console.log(`❌ ${name}`);
      console.log(`   Error: ${error.message}`);
      results.failed.push({ name, error: error.message });
      return { success: false, error: error.message };
    }
  };
  
  console.log('\n📚 STANDARDS API ENDPOINTS');
  console.log('-'.repeat(80));
  
  // 1. GET /api/standards
  await test('GET /api/standards - List all standards', '/standards');
  
  // 2. GET /api/standards/:book
  await test('GET /api/standards/PMBOK - Get standard topics', '/standards/PMBOK');
  
  // 3. GET /api/standards/:standard/topic/:topicId (need to get a real topic ID first)
  const standardRes = await fetch(`${BASE_URL}/standards/PMBOK`);
  const standardData = await standardRes.json();
  if (standardData.topics && standardData.topics.length > 0) {
    const topicId = standardData.topics[0].id;
    await test(
      `GET /api/standards/PMBOK/topic/${topicId} - Get specific topic`,
      `/standards/PMBOK/topic/${topicId}`
    );
  }
  
  // 4. GET /api/standards/:book/chunk/:chunkId (OLD API - should fail or return compatibility)
  await test(
    'GET /api/standards/PMBOK/chunk/PMBOK_chunk_1 - Get chunk (OLD API)',
    '/standards/PMBOK/chunk/PMBOK_chunk_1'
  );
  
  // 5. GET /api/standards/:standard/pages/:startPage/:endPage
  await test(
    'GET /api/standards/PMBOK/pages/1/10 - Get topics by page range',
    '/standards/PMBOK/pages/1/10'
  );
  
  // 6. GET /api/standards/:standard/categories
  await test(
    'GET /api/standards/PMBOK/categories - Get categories',
    '/standards/PMBOK/categories'
  );
  
  console.log('\n\n🔍 SEARCH API ENDPOINTS');
  console.log('-'.repeat(80));
  
  // 7. POST /api/search
  await test(
    'POST /api/search - Search topics',
    '/search',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'risk management', limit: 5 })
    }
  );
  
  // 8. POST /api/search/topics
  await test(
    'POST /api/search/topics - Multi-topic search',
    '/search/topics',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topics: ['Risk Management', 'Quality'], standards: ['PMBOK'] })
    }
  );
  
  // 9. GET /api/search/suggest/:query
  await test(
    'GET /api/search/suggest/risk - Get suggestions',
    '/search/suggest/risk'
  );
  
  console.log('\n\n⚖️  COMPARISON API ENDPOINTS');
  console.log('-'.repeat(80));
  
  // 10. POST /api/comparison
  await test(
    'POST /api/comparison - Compare topic across standards',
    '/comparison',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: 'Risk Management', standards: ['PMBOK', 'PRINCE2'] })
    }
  );
  
  // 11. GET /api/comparison/history
  await test(
    'GET /api/comparison/history - Get comparison history',
    '/comparison/history?limit=5'
  );
  
  // 12. POST /api/comparison/multi-topic
  await test(
    'POST /api/comparison/multi-topic - Multi-topic comparison',
    '/comparison/multi-topic',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topics: ['Risk', 'Quality'], standards: ['PMBOK', 'PRINCE2'] })
    }
  );
  
  console.log('\n\n💡 INSIGHTS API ENDPOINTS');
  console.log('-'.repeat(80));
  
  // 13. GET /api/insights
  await test('GET /api/insights - Get overall insights', '/insights');
  
  // 14. GET /api/insights/topics
  await test('GET /api/insights/topics - Get all topics', '/insights/topics');
  
  // 15. GET /api/insights/topics?standard=PMBOK
  await test('GET /api/insights/topics?standard=PMBOK - Get topics by standard', '/insights/topics?standard=PMBOK');
  
  // 16. GET /api/insights/coverage
  await test('GET /api/insights/coverage - Get coverage analysis', '/insights/coverage');
  
  // 17. GET /api/insights/statistics
  await test('GET /api/insights/statistics - Get statistics', '/insights/statistics');
  
  console.log('\n\n🔄 PROCESS API ENDPOINTS');
  console.log('-'.repeat(80));
  
  // 18. POST /api/process/generate
  await test(
    'POST /api/process/generate - Generate process',
    '/process/generate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        scenario: 'construction project with waterfall methodology',
        selectedStandards: ['PMBOK', 'PRINCE2']
      })
    }
  );
  
  // 19. POST /api/process/validate
  await test(
    'POST /api/process/validate - Validate user process',
    '/process/validate',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userProcess: {
          phases: [
            { name: 'Planning', activities: ['Define scope'] }
          ]
        },
        standards: ['PMBOK']
      })
    }
  );
  
  // 20. GET /api/process/templates
  await test('GET /api/process/templates - Get process templates', '/process/templates');
  
  // Summary
  console.log('\n\n' + '='.repeat(80));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(80));
  console.log(`✅ Passed: ${results.passed.length}`);
  console.log(`❌ Failed: ${results.failed.length}`);
  console.log(`📈 Success Rate: ${Math.round(results.passed.length / (results.passed.length + results.failed.length) * 100)}%`);
  
  if (results.failed.length > 0) {
    console.log('\n\n❌ FAILED ENDPOINTS:');
    console.log('-'.repeat(80));
    results.failed.forEach(f => {
      console.log(`   ${f.name}`);
      console.log(`   Status: ${f.status || 'N/A'}`);
      console.log(`   Error: ${f.error?.error || f.error?.message || f.error || 'Unknown'}`);
      console.log('');
    });
  }
  
  console.log('\n' + '='.repeat(80));
}

testAllEndpoints();
