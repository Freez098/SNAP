// Test script - run with: node scratch/test-search.mjs
import * as cheerio from 'cheerio';

// Test 1: Bing
try {
  const r = await fetch('https://www.bing.com/search?q=React+hooks+tutorial&cc=en', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });
  const html = await r.text();
  const $ = cheerio.load(html);
  const count = $('#b_results .b_algo').length;
  console.log('✅ Bing results count:', count);
  if (count > 0) {
    const first = $('#b_results .b_algo').first();
    console.log('  Title:', first.find('h2 a').text().trim());
    console.log('  URL:', first.find('h2 a').attr('href'));
  } else {
    console.log('  ⚠️ Zero Bing results - may be blocked');
  }
} catch (e) {
  console.error('❌ Bing error:', e.message);
}

// Test 2: Wikipedia search  
try {
  const r = await fetch('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=React+hooks&format=json&origin=*&srlimit=5');
  const data = await r.json();
  console.log('\n✅ Wikipedia search count:', data.query?.search?.length);
  console.log('  First:', data.query?.search?.[0]?.title);
} catch(e) {
  console.error('❌ Wikipedia error:', e.message);
}

// Test 3: YouTube via youtube-search-api
try {
  const yts = await import('youtube-search-api');
  const m = yts.default || yts;
  const ytRes = await m.GetListByKeyword('React hooks tutorial', false, 3);
  console.log('\n✅ YouTube results:', ytRes.items?.filter(i => i.type === 'video').length);
  const first = ytRes.items?.find(i => i.type === 'video');
  if (first) console.log('  First:', first.title, '|', first.channelTitle);
} catch(e) {
  console.error('❌ YouTube error:', e.message);
}
