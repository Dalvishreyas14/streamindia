import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon, Users, Radio, X } from 'lucide-react';
import api from '@/lib/api';
import { formatNumber } from '@/lib/utils';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/streams?q=${encodeURIComponent(query)}`);
      setResults(data.success ? data.data : []);
    } catch { setResults([]); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Search</h1>
      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search creators, streams..." className="input-field !pl-10" autoFocus />
        </div>
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {loading && <div className="text-center py-10"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin mx-auto" /></div>}

      {results && (
        <div>
          <h2 className="text-lg font-semibold mb-4">{results.length} results</h2>
          {results.length > 0 ? (
            <div className="space-y-3">
              {results.map((stream: any) => (
                <Link key={stream.id} to={`/stream/${stream.id}`} className="card flex items-center gap-4">
                  <div className="w-20 h-14 bg-gray-800 rounded-lg shrink-0 flex items-center justify-center">
                    {stream.status === 'LIVE' ? <span className="badge-live">LIVE</span> : <Radio className="w-5 h-5 text-gray-600" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium truncate">{stream.title}</div>
                    <div className="text-sm text-gray-500">{stream.creator?.user?.name} &middot; {stream.category?.name || 'Uncategorized'}</div>
                  </div>
                  <div className="text-sm text-gray-500 flex items-center gap-1"><Users className="w-4 h-4" /> {formatNumber(stream.viewerCount)}</div>
                </Link>
              ))}
            </div>
          ) : <p className="text-gray-500 text-center py-10">No results found.</p>}
        </div>
      )}
    </div>
  );
}
