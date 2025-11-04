"use client";
import { useEffect, useState } from 'react';

export default function Page() {
  const [query, setQuery] = useState('QA');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  async function search(q) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      setError(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { search(query); }, []);

  return (
    <main style={{ maxWidth: 900, margin: '40px auto', padding: '0 16px' }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>LinkedIn Jobs Finder</h1>
      <p style={{ opacity: 0.8, marginBottom: 24 }}>Search latest LinkedIn job postings by keyword (e.g., "QA", "QA Engineer").</p>
      <form onSubmit={(e)=>{e.preventDefault(); search(query);}} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search keywords..." aria-label="Search keywords"
          style={{ flex: 1, padding: '10px 12px', borderRadius: 8, border: '1px solid #2b3249', background: '#11162a', color: '#e6e9f0' }} />
        <button type="submit" disabled={loading} style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #2b3249', background: '#1d61ff', color: 'white' }}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>
      {error && <div style={{ color: '#ff7a7a', marginBottom: 12 }}>{error}</div>}
      {!loading && results.length === 0 && <div style={{ opacity: 0.8 }}>No results yet.</div>}
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
        {results.map((r, idx) => (
          <li key={r.url + idx} style={{ padding: 14, borderRadius: 10, background: '#0f1530', border: '1px solid #2b3249' }}>
            <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 18, fontWeight: 600 }}>
              {r.title}
            </a>
            <div style={{ opacity: 0.75, fontSize: 13, marginTop: 4 }}>{r.source} ? {r.host}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
