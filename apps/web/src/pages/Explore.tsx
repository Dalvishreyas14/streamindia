import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search as SearchIcon, Users, Radio } from 'lucide-react';
import api from '@/lib/api';
import { formatNumber } from '@/lib/utils';

export default function Explore() {
  const [query, setQuery] = useState('');
  const { data: streams } = useQuery({ queryKey: ['exploreStreams'], queryFn: async () => { const { data } = await api.get('/streams'); return data.success ? data.data : []; } });
  const { data: creators } = useQuery({ queryKey: ['risingCreators'], queryFn: async () => { const { data } = await api.get('/users/creators/risings'); return data.success ? data.data : []; } });

  const categories = [
    { name: 'Gaming', emoji: '🎮', slug: 'gaming' }, { name: 'Fitness', emoji: '💪', slug: 'fitness' },
    { name: 'Music', emoji: '🎵', slug: 'music' }, { name: 'Education', emoji: '📚', slug: 'education' },
    { name: 'Cooking', emoji: '🍳', slug: 'cooking' }, { name: 'Comedy', emoji: '😂', slug: 'comedy' },
    { name: 'Business', emoji: '💼', slug: 'business' }, { name: 'Technology', emoji: '💻', slug: 'technology' },
    { name: 'Art', emoji: '🎨', slug: 'art' }, { name: 'Entertainment', emoji: '🎤', slug: 'entertainment' },
    { name: 'Wellness', emoji: '🧘', slug: 'wellness' }, { name: 'Shopping', emoji: '🛍️', slug: 'shopping' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Explore</h1>
        <div className="relative max-w-md">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search creators, streams..." className="input-field !pl-10" />
        </div>
      </div>

      <div className="mb-10">
        <h2 className="text-xl font-bold mb-4">Categories</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {categories.map(c => (
            <Link key={c.slug} to={`/categories?cat=${c.slug}`} className="card text-center hover:border-brand-600/50">
              <div className="text-3xl mb-1">{c.emoji}</div>
              <div className="text-sm font-medium">{c.name}</div>
            </Link>
          ))}
        </div>
      </div>

      {streams && streams.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Radio className="w-5 h-5 text-red-500" /> Live Now</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {streams.map((s: any) => (
              <Link key={s.id} to={`/stream/${s.id}`} className="card !p-0 overflow-hidden">
                <div className="aspect-video bg-gray-800 relative">
                  <div className="absolute top-2 left-2 badge-live">LIVE</div>
                  <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded text-xs flex items-center gap-1"><Users className="w-3 h-3" /> {formatNumber(s.viewerCount)}</div>
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-gray-900 p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-sm font-bold">{s.creator?.user?.name?.[0]}</div>
                      <div><div className="text-sm font-medium">{s.creator?.user?.name}</div><div className="text-xs text-gray-400">{s.title}</div></div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {creators && creators.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Rising Creators</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {creators.slice(0, 10).map((cp: any) => (
              <Link key={cp.id} to={`/creator/${cp.user.username}`} className="card text-center">
                <div className="w-14 h-14 rounded-full bg-brand-600 mx-auto mb-2 flex items-center justify-center text-lg font-bold">{cp.user.name[0]}</div>
                <div className="text-sm font-medium truncate">{cp.user.name}</div>
                <div className="text-xs text-gray-500">@{cp.user.username}</div>
                <div className="text-xs text-brand-400 mt-1">{formatNumber(cp.totalFollowers)} followers</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
