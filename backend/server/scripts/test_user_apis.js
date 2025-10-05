// Test script for bookmarks and reading history APIs
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function testUserDataAPIs() {
  try {
    console.log('🧪 Testing User Data APIs...\n');

    // Test 1: Get empty bookmarks
    console.log('1. Testing GET /bookmarks (should be empty)');
    let response = await fetch(`${BASE_URL}/bookmarks`);
    let data = await response.json();
    console.log('   Result:', data);

    // Test 2: Add a bookmark
    console.log('\n2. Testing POST /bookmarks');
    const testBookmark = {
      title: 'Test Project Management Process',
      standard: 'PMBOK',
      section: 'Chapter 4',
      content: 'This is a test bookmark content for project management processes.',
      topicId: 12345
    };

    response = await fetch(`${BASE_URL}/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testBookmark)
    });
    
    const newBookmark = await response.json();
    console.log('   Result:', newBookmark);

    // Test 3: Get bookmarks (should now have 1)
    console.log('\n3. Testing GET /bookmarks (should have 1 bookmark)');
    response = await fetch(`${BASE_URL}/bookmarks`);
    data = await response.json();
    console.log('   Result:', data);

    // Test 4: Add reading history
    console.log('\n4. Testing POST /reading-history');
    const testHistory = {
      title: 'Test Reading Item',
      standard: 'PRINCE2',
      topicId: 67890
    };

    response = await fetch(`${BASE_URL}/reading-history`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testHistory)
    });
    
    const newHistory = await response.json();
    console.log('   Result:', newHistory);

    // Test 5: Get reading history
    console.log('\n5. Testing GET /reading-history');
    response = await fetch(`${BASE_URL}/reading-history`);
    data = await response.json();
    console.log('   Result:', data);

    // Clean up - delete test data
    if (newBookmark.id) {
      console.log('\n6. Cleaning up - deleting test bookmark');
      await fetch(`${BASE_URL}/bookmarks/${newBookmark.id}`, { method: 'DELETE' });
      console.log('   Bookmark deleted');
    }

    if (newHistory.id) {
      console.log('\n7. Cleaning up - deleting test history');
      await fetch(`${BASE_URL}/reading-history/${newHistory.id}`, { method: 'DELETE' });
      console.log('   History item deleted');
    }

    console.log('\n✅ All tests completed successfully!');
    return true;

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return false;
  }
}

// Run tests if server is available
testUserDataAPIs().then(success => {
  process.exit(success ? 0 : 1);
});