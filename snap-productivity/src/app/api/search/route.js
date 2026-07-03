import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import yts from 'youtube-search-api';

export const dynamic = 'force-dynamic';

// Decode Bing tracking URLs to get the real URL
function decodeBingUrl(raw) {
  try {
    // Bing wraps real URLs in ck/a tracking links - extract from 'u=' param
    const match = raw.match(/[?&]u=a1([A-Za-z0-9_-]+)/);
    if (match) {
      return atob(match[1].replace(/-/g, '+').replace(/_/g, '/'));
    }
    // Sometimes it's just a direct URL
    if (raw.startsWith('http')) return raw;
  } catch {}
  return raw;
}

// Get favicon URL
function getFavicon(url) {
  try { return `https://www.google.com/s2/favicons?sz=32&domain=${new URL(url).hostname}`; }
  catch { return null; }
}

// Classify result type based on URL/title
function classifyResult(url = '', title = '') {
  const u = url.toLowerCase();
  if (u.includes('youtube.com') || u.includes('youtu.be')) return { type: 'video', label: 'Video', color: 'var(--rose-400)', bg: 'rgba(244,63,94,0.1)' };
  if (u.includes('arxiv.org') || u.includes('scholar.google') || u.includes('researchgate') || u.includes('.edu') || u.includes('academic') || u.includes('journal') || u.includes('jstor')) return { type: 'academic', label: 'Academic', color: 'var(--purple-400)', bg: 'rgba(168,85,247,0.1)' };
  if (u.includes('.pdf')) return { type: 'document', label: 'Document', color: 'var(--amber-400)', bg: 'rgba(245,158,11,0.1)' };
  if (u.includes('github.com') || u.includes('gitlab.com') || u.includes('stackoverflow.com') || u.includes('codepen.io')) return { type: 'code', label: 'Code', color: 'var(--cyan-400)', bg: 'rgba(6,182,212,0.1)' };
  if (u.includes('medium.com') || u.includes('dev.to') || u.includes('hashnode') || u.includes('substack') || u.includes('blog')) return { type: 'article', label: 'Article', color: 'var(--emerald-400)', bg: 'rgba(16,185,129,0.1)' };
  if (u.includes('wikipedia.org')) return { type: 'wiki', label: 'Wiki', color: 'var(--blue-400)', bg: 'rgba(59,130,246,0.1)' };
  return { type: 'web', label: 'Web', color: 'var(--blue-400)', bg: 'rgba(59,130,246,0.1)' };
}

export async function POST(req) {
  try {
    const { query } = await req.json();
    if (!query?.trim()) return NextResponse.json({ error: 'Query is required' }, { status: 400 });

    const q = query.trim();
    const results = [];
    const seenUrls = new Set();

    // ─────────────────────────────────────────────
    // SOURCE 1: YouTube Video Search (Real-Time)
    // ─────────────────────────────────────────────
    try {
      const ytRes = await yts.GetListByKeyword(q, false, 5);
      if (ytRes?.items) {
        ytRes.items
          .filter(v => v.type === 'video')
          .slice(0, 3)
          .forEach(v => {
            const url = `https://www.youtube.com/watch?v=${v.id}`;
            if (!seenUrls.has(url)) {
              seenUrls.add(url);
              results.push({
                title: v.title,
                url,
                description: v.channelTitle ? `by ${v.channelTitle} · ${v.length?.simpleText || ''}` : 'Video Tutorial',
                source: v.channelTitle || 'YouTube',
                favicon: `https://i.ytimg.com/vi/${v.id}/default.jpg`,
                thumbnail: v.thumbnail?.thumbnails?.[0]?.url || null,
                type: 'video', label: 'Video',
                color: 'var(--rose-400)', bg: 'rgba(244,63,94,0.1)',
              });
            }
          });
      }
    } catch (e) {
      console.error('[Search] YouTube error:', e.message);
    }

    // ─────────────────────────────────────────────
    // SOURCE 2: Bing Web Search (Real-Time Web)
    // ─────────────────────────────────────────────
    try {
      const bingRes = await fetch(
        `https://www.bing.com/search?q=${encodeURIComponent(q)}&count=12&setlang=en`,
        {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml',
            'Accept-Language': 'en-US,en;q=0.9',
            'Cache-Control': 'no-cache',
          },
          signal: AbortSignal.timeout(8000),
        }
      );
      const html = await bingRes.text();
      const $ = cheerio.load(html);

      $('#b_results .b_algo').slice(0, 8).each((_, el) => {
        const title = $(el).find('h2 a').text().trim();
        const rawUrl = $(el).find('h2 a').attr('href') || '';
        const description = $(el).find('.b_caption p').text().trim() || $(el).find('.b_algoSlug').text().trim() || '';

        if (!title || !rawUrl) return;

        // Decode Bing tracking URL
        let url = decodeBingUrl(rawUrl);
        // If still a bing URL, try to extract from the cite element
        if (url.includes('bing.com/ck') || url.includes('bing.com/search')) {
          const cite = $(el).find('cite').text().trim();
          if (cite && cite.startsWith('http')) url = cite;
          else if (cite) url = `https://${cite.split('/')[0]}`;
        }

        if (!url || !url.startsWith('http') || seenUrls.has(url)) return;
        seenUrls.add(url);

        let domain = url;
        try { domain = new URL(url).hostname.replace('www.', ''); } catch {}

        const classification = classifyResult(url, title);
        results.push({
          title,
          url,
          description: description.substring(0, 200),
          source: domain,
          favicon: getFavicon(url),
          thumbnail: null,
          ...classification,
        });
      });
    } catch (e) {
      console.error('[Search] Bing error:', e.message);
    }

    // ─────────────────────────────────────────────
    // SOURCE 3: Wikipedia Full Search (Supplement)
    // ─────────────────────────────────────────────
    try {
      const wikiRes = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*&srlimit=3`,
        { signal: AbortSignal.timeout(5000) }
      );
      const wikiData = await wikiRes.json();
      if (wikiData.query?.search) {
        for (const article of wikiData.query.search.slice(0, 2)) {
          const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(article.title.replace(/ /g, '_'))}`;
          if (!seenUrls.has(url)) {
            seenUrls.add(url);
            // Strip HTML tags from snippet
            const snippet = article.snippet?.replace(/<[^>]+>/g, '') || '';
            results.push({
              title: article.title,
              url,
              description: snippet.substring(0, 200),
              source: 'en.wikipedia.org',
              favicon: 'https://www.google.com/s2/favicons?sz=32&domain=wikipedia.org',
              thumbnail: null,
              type: 'wiki', label: 'Wiki',
              color: 'var(--blue-400)', bg: 'rgba(59,130,246,0.1)',
            });
          }
        }
      }
    } catch (e) {
      console.error('[Search] Wikipedia error:', e.message);
    }

    // ─────────────────────────────────────────────
    // FALLBACK: Indonesian Wikipedia if still empty
    // ─────────────────────────────────────────────
    if (results.length === 0) {
      try {
        const wikiID = await fetch(
          `https://id.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=5&format=json&origin=*`
        );
        const wikiIDData = await wikiID.json();
        if (wikiIDData[1]) {
          wikiIDData[1].forEach((title, i) => {
            const url = wikiIDData[3][i];
            if (url && !seenUrls.has(url)) {
              seenUrls.add(url);
              results.push({
                title,
                url,
                description: wikiIDData[2][i] || 'Wikipedia Indonesia',
                source: 'id.wikipedia.org',
                favicon: 'https://www.google.com/s2/favicons?sz=32&domain=wikipedia.org',
                thumbnail: null,
                type: 'wiki', label: 'Wiki',
                color: 'var(--blue-400)', bg: 'rgba(59,130,246,0.1)',
              });
            }
          });
        }
      } catch {}
    }

    // Sort: videos first, then academic/code, then web
    const ORDER = { video: 0, academic: 1, code: 2, article: 3, document: 4, wiki: 5, web: 6 };
    results.sort((a, b) => (ORDER[a.type] ?? 9) - (ORDER[b.type] ?? 9));

    return NextResponse.json({
      results,
      total: results.length,
      query: q,
      relatedSearches: [], // Can be populated by AI in future
    });

  } catch (error) {
    console.error('[Search API] Fatal:', error.message);
    return NextResponse.json({ error: 'Gagal melakukan pencarian.' }, { status: 500 });
  }
}
