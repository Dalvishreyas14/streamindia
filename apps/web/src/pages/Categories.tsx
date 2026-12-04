import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import api from '@/lib/api';
import { formatNumber } from '@/lib/utils';

export default function Categories() {
  const [searchParams] = useSearchParams();
  const activeCat = searchParams.get('cat');
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: async () => { const { data } = await api.get('/categories'); return data.success ? data.data : []; } });
  const { data: catData } = useQuery({ queryKey: ['categoryStreams', activeCat], queryFn: async () => { if (!activeCat) return null; const { data } = await api.get(`/categories/${activeCat}`); return data.success ? data.data : null; }, enabled: !!activeCat });

  const defaults = [
    { name: 'Gaming', emoji: '🎮', slug: 'gaming' }, { name: 'Fitness', emoji: '💪', slug: 'fitness' },
    { name: 'Music', emoji: '🎵', slug: 'music' }, { name: 'Education', emoji: '📚', slug: 'education' },
    { name: 'Cooking', emoji: '🍳', slug: 'cooking' }, { name: 'Comedy', emoji: '😂', slug: 'comedy' },
    { name: 'Business', emoji: '💼', slug: 'business' }, { name: 'Technology', emoji: '💻', slug: 'technology' },
    { name: 'Art', emoji: '🎨', slug: 'art' }, { name: 'Entertainment', emoji: '🎤', slug: 'entertainment' },
    { name: 'Wellness', emoji: '🧘', slug: 'wellness' }, { name: 'Shopping', emoji: '🛍️', slug: 'shopping' },
  ];

  const cats = categories?.length ? categories : defaults;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
        {cats.map((c: any) => (
          <Link key={c.slug} to={`/categories?cat=${c.slug}`} className={`card text-center transition-all ${activeCat === c.slug ? 'border-brand-500 bg-brand-600/10' : 'hover:border-gray-700'}`}>
            <div className="text-4xl mb-2">{c.emoji}</div>
            <div className="font-semibold">{c.name}</div>
            {c._count && <div className="text-xs text-gray-500">{c._count.streams} live</div>}
          </Link>
        ))}
      </div>
      {catData && (
        <div>
          <h2 className="text-2xl font-bold mb-4">{catData.emoji} {catData.name}</h2>
          {catData.streams?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {catData.streams.map((s: any) => (
                <Link key={s.id} to={`/stream/${s.id}`} className="card !p-0 overflow-hidden">
                  <div className="aspect-video bg-gray-800 relative">
                    <div className="absolute top-2 left-2 badge-live">LIVE</div>
                    <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded text-xs flex items-center gap-1"><Users className="w-3 h-3" /> {formatNumber(s.viewerCount)}</div>
                    <div className="absolute bottom-2 left-2 right-2 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-sm font-bold">{s.creator?.user?.name?.[0]}</div>
                      <div className="text-sm font-medium">{s.creator?.user?.name}</div>
                    </div>
                  </div>
                  <div className="p-3"><div className="text-sm font-medium">{s.title}</div></div>
                </Link>
              ))}
            </div>
          ) : <p className="text-gray-500 py-10 text-center">No live streams in this category right now.</p>}
        </div>
      )}
    </div>
  );
}
