import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { MessageCircle, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Communities() {
  const queryClient = useQueryClient();
  const { data: communities, isLoading } = useQuery({ queryKey: ['communities'], queryFn: async () => { const { data } = await api.get('/communities'); return data.success ? data.data : []; } });

  const joinMutation = useMutation({
    mutationFn: async (id: string) => { await api.post(`/communities/${id}/join`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['communities'] }); toast.success('Joined!'); },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Failed'),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2"><MessageCircle className="w-7 h-7" /> Communities</h1>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card"><div className="h-32 skeleton mb-3" /><div className="h-4 skeleton w-2/3 mb-2" /><div className="h-3 skeleton w-1/3" /></div>)}</div>
      ) : communities && communities.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {communities.map((c: any) => (
            <div key={c.id} className="card">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-brand-600 flex items-center justify-center text-lg font-bold">{c.name[0]}</div>
                <div>
                  <h3 className="font-semibold">{c.name}</h3>
                  <div className="text-xs text-gray-500 flex items-center gap-1"><Users className="w-3 h-3" /> {c.memberCount} members</div>
                </div>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{c.description || 'No description'}</p>
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">by {c.creator?.user?.name}</div>
                <button onClick={() => joinMutation.mutate(c.id)} className="btn-primary text-sm !px-3 !py-1.5">Join</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20"><MessageCircle className="w-16 h-16 text-gray-700 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-400 mb-2">No Communities Yet</h3><p className="text-gray-600">Be the first to create a community!</p></div>
      )}
    </div>
  );
}
