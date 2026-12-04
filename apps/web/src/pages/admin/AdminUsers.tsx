import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Ban, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['adminUsers'], queryFn: async () => { const { data } = await api.get('/admin/users'); return data; } });

  const banMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'ban' | 'unban' }) => { await api.put(`/admin/users/${id}/${action}`); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['adminUsers'] }); toast.success('Updated'); },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manage Users</h1>
      {isLoading ? <div className="flex justify-center py-10"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div> : (
        <div className="space-y-2">
          {data?.data?.map((u: any) => (
            <div key={u.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center font-bold">{u.name[0]}</div>
                <div>
                  <div className="font-medium">{u.name} <span className="text-gray-500 text-sm">@{u.username}</span></div>
                  <div className="text-xs text-gray-500">{u.email} &middot; {u.role} &middot; {formatDate(u.createdAt)}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${u.isBanned ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'}`}>{u.isBanned ? 'Banned' : 'Active'}</span>
                {u.isBanned ? (
                  <button onClick={() => banMutation.mutate({ id: u.id, action: 'unban' })} className="text-green-400 hover:text-green-300"><CheckCircle className="w-5 h-5" /></button>
                ) : (
                  <button onClick={() => banMutation.mutate({ id: u.id, action: 'ban' })} className="text-red-400 hover:text-red-300"><Ban className="w-5 h-5" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
