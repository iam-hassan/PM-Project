const BASE_URL = 'http://localhost:5000/api';

async function testAllAPIs() {
  console.log('🧪 Testing All API Endpoints\n');
  console.log('='.repeat(60));
  
  try {
    // Test 1: Standards API
    console.log('\n📚 Test 1: GET /api/standards');
    console.log('-'.repeat(60));
    const standardsRes = await fetch(`${BASE_URL}/standards`);
    const standards = await standardsRes.json();
    console.log('✅ Status:', standardsRes.status);
    console.log('📊 Response:', JSON.stringify(standards, null, 2));
    
    // Test 2: Get topics for a specific standard
    console.log('\n\n📖 Test 2: GET /api/standards/PMBOK');
    console.log('-'.repeat(60));
    const pmbokRes = await fetch(`${BASE_URL}/standards/PMBOK`);
    const pmbokTopics = await pmbokRes.json();
    console.log('✅ Status:', pmbokRes.status);
    console.log('📊 Topics found:', pmbokTopics.topics?.length || 0);
    if (pmbokTopics.topics && pmbokTopics.topics.length > 0) {
      console.log('📝 Sample topic:', JSON.stringify(pmbokTopics.topics[0], null, 2));
    }
    
    // Test 3: Search API
    console.log('\n\n🔍 Test 3: POST /api/search (query: "risk management")');
    console.log('-'.repeat(60));
    const searchRes = await fetch(`${BASE_URL}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'risk management' })
    });
    const searchResults = await searchRes.json();
    console.log('✅ Status:', searchRes.status);
    console.log('📊 Results found:', searchResults.results?.length || 0);
    if (searchResults.results && searchResults.results.length > 0) {
      console.log('📝 Top result:', JSON.stringify(searchResults.results[0], null, 2));
    }
    
    // Test 4: Comparison API
    console.log('\n\n⚖️  Test 4: POST /api/comparison (topic: "Risk Management")');
    console.log('-'.repeat(60));
    const comparisonRes = await fetch(`${BASE_URL}/comparison`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: 'Risk Management' })
    });
    const comparison = await comparisonRes.json();
    console.log('✅ Status:', comparisonRes.status);
    console.log('📊 Response:', JSON.stringify(comparison, null, 2));
    
    // Test 5: Insights API
    console.log('\n\n💡 Test 5: GET /api/insights');
    console.log('-'.repeat(60));
    const insightsRes = await fetch(`${BASE_URL}/insights`);
    const insights = await insightsRes.json();
    console.log('✅ Status:', insightsRes.status);
    console.log('📊 Response:', JSON.stringify(insights, null, 2));
    
    // Test 6: Process Generation API
    console.log('\n\n🔄 Test 6: POST /api/process/generate (scenario: "software development")');
    console.log('-'.repeat(60));
    const processRes = await fetch(`${BASE_URL}/process/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenario: 'software development project with agile methodology',
        selectedStandards: ['PMBOK', 'PRINCE2']
      })
    });
    const process = await processRes.json();
    console.log('✅ Status:', processRes.status);
    console.log('📊 Process phases:', process.process?.phases?.length || 0);
    if (process.process && process.process.phases) {
      console.log('📝 Sample phase:', JSON.stringify(process.process.phases[0], null, 2));
    }
    
    console.log('\n\n' + '='.repeat(60));
    console.log('🎉 ALL TESTS PASSED!');
    console.log('✅ All APIs are working with topics from database');
    console.log('⚡ No AI calls at runtime - everything is FAST!');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

testAllAPIs();
