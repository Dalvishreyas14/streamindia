import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Grid3X3 } from 'lucide-react';

export default function AdminCategories() {
  const { data: categories, isLoading } = useQuery({ queryKey: ['adminCategories'], queryFn: async () => { const { data } = await api.get('/admin/categories'); return data.success ? data.data : []; } });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Categories</h1>
      {isLoading ? <div className="flex justify-center py-10"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories?.map((c: any) => (
            <div key={c.id} className="card text-center">
              <div className="text-3xl mb-2">{c.emoji || '📁'}</div>
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-gray-500">{c._count?.streams || 0} streams</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
