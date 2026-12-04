import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, Radio, Search as SearchIcon } from 'lucide-react';
import { useState } from 'react';
import api from '@/lib/api';
import { formatNumber } from '@/lib/utils';

export default function Live() {
  const [search, setSearch] = useState('');
  const { data: streams, isLoading } = useQuery({ queryKey: ['liveStreams'], queryFn: async () => { const { data } = await api.get('/streams/live'); return data.success ? data.data : []; } });

  const filtered = streams?.filter((s: any) => s.title?.toLowerCase().includes(search.toLowerCase()) || s.creator?.user?.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" /> Live Now</h1>
          <p className="text-gray-500 mt-1">{streams?.length || 0} streams live</p>
        </div>
        <div className="relative w-full sm:w-auto">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search live streams..." className="input-field !pl-9 !w-full sm:!w-64" />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="card !p-0"><div className="aspect-video skeleton" /><div className="p-3 space-y-2"><div className="h-4 skeleton w-2/3" /><div className="h-3 skeleton w-1/2" /></div></div>)}
        </div>
      ) : filtered && filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((stream: any) => (
            <Link key={stream.id} to={`/stream/${stream.id}`} className="card !p-0 overflow-hidden group">
              <div className="aspect-video bg-gray-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
                <div className="absolute top-2 left-2 badge-live">LIVE</div>
                <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded text-xs flex items-center gap-1"><Users className="w-3 h-3" /> {formatNumber(stream.viewerCount)}</div>
                <div className="absolute bottom-2 left-2 right-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-sm font-bold shrink-0">{stream.creator?.user?.name?.[0]}</div>
                    <div className="min-w-0"><div className="text-sm font-medium truncate">{stream.creator?.user?.name}</div></div>
                  </div>
                </div>
              </div>
              <div className="p-3">
                <div className="text-sm font-medium truncate mb-1">{stream.title}</div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  {stream.category && <span>{stream.category.emoji} {stream.category.name}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Radio className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Live Streams</h3>
          <p className="text-gray-600">Check back later or be the first to go live!</p>
        </div>
      )}
    </div>
  );
}
