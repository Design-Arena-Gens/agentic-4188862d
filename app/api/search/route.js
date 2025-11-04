import { NextResponse } from 'next/server';
import { load } from 'cheerio';

function buildDuckDuckGoUrl(q) {
  const query = `site:linkedin.com/jobs ${q}`.trim();
  const base = 'https://html.duckduckgo.com/html/';
  const url = `${base}?q=${encodeURIComponent(query)}&kl=us-en`;
  return url;
}

function normalizeUrl(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('duckduckgo.com') && u.pathname.startsWith('/l/')) {
      const wrapped = u.searchParams.get('uddg');
      if (wrapped) return decodeURIComponent(wrapped);
    }
  } catch {}
  return url;
}

function isLinkedInJob(url) {
  try {
    const u = new URL(url);
    return u.hostname.endsWith('linkedin.com') && u.pathname.includes('/jobs/');
  } catch {
    return false;
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || 'QA').slice(0, 100);
  const ddgUrl = buildDuckDuckGoUrl(q);

  try {
    const res = await fetch(ddgUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; JobFinderBot/1.0; +https://agentic-4188862d.vercel.app)',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      cache: 'no-store'
    });
    const html = await res.text();
    const $ = load(html);

    const results = [];
    $('a.result__a').each((_, el) => {
      const title = $(el).text().trim();
      const rawHref = $(el).attr('href') || '';
      const url = normalizeUrl(rawHref);
      if (isLinkedInJob(url)) {
        const host = (() => { try { return new URL(url).hostname; } catch { return 'linkedin.com'; } })();
        results.push({ title, url, source: 'LinkedIn', host });
      }
    });

    const seen = new Set();
    const unique = [];
    for (const r of results) {
      if (!seen.has(r.url)) {
        seen.add(r.url);
        unique.push(r);
      }
    }

    return NextResponse.json({ query: q, count: unique.length, results: unique.slice(0, 50) }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch results', details: String(e) }, { status: 500 });
  }
}
