import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { BookOpen, Star, Users } from 'lucide-react';

export default function Courses() {
  const { data: courses, isLoading } = useQuery({ queryKey: ['courses'], queryFn: async () => { const { data } = await api.get('/courses'); return data.success ? data.data : []; } });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2"><BookOpen className="w-7 h-7" /> Courses</h1>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card"><div className="h-40 skeleton mb-3" /><div className="h-4 skeleton w-2/3 mb-2" /><div className="h-3 skeleton w-1/3" /></div>)}</div>
      ) : courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c: any) => (
            <div key={c.id} className="card group cursor-pointer">
              <div className="h-40 bg-gray-800 rounded-xl mb-3 flex items-center justify-center">
                <BookOpen className="w-12 h-12 text-gray-700" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-400">{c.difficulty}</span>
                {c.category && <span className="text-xs text-gray-500">{c.category.name}</span>}
              </div>
              <h3 className="font-semibold mb-1">{c.title}</h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{c.description || 'No description'}</p>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3 text-gray-500">
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {c.studentCount}</span>
                  <span className="flex items-center gap-1"><Star className="w-3 h-3" /> {c.rating}</span>
                </div>
                <div className="font-bold text-brand-400">{formatCurrency(c.price)}</div>
              </div>
              <div className="mt-2 text-xs text-gray-500">by {c.creator?.user?.name}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20"><BookOpen className="w-16 h-16 text-gray-700 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-400 mb-2">No Courses Yet</h3><p className="text-gray-600">Check back later for creator courses.</p></div>
      )}
    </div>
  );
}
