import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminReports() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['adminReports'], queryFn: async () => { const { data } = await api.get('/admin/reports'); return data; } });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => { await api.put(`/admin/reports/${id}`, { status }); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['adminReports'] }); toast.success('Updated'); },
  });

  const statuses = ['REVIEWED', 'DISMISSED', 'WARNED', 'SUSPENDED', 'BANNED'];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reports</h1>
      {isLoading ? <div className="flex justify-center py-10"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div> : (
        <div className="space-y-2">
          {data?.data?.map((r: any) => (
            <div key={r.id} className="card">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-medium">{r.targetType} &middot; {r.reason}</div>
                  <div className="text-xs text-gray-500">Reported by {r.reporter?.name} &middot; {formatDate(r.createdAt)}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === 'PENDING' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-gray-800 text-gray-400'}`}>{r.status}</span>
              </div>
              {r.message && <p className="text-sm text-gray-400 mb-2">{r.message}</p>}
              {r.status === 'PENDING' && (
                <div className="flex gap-2">
                  {statuses.map(s => (
                    <button key={s} onClick={() => updateMutation.mutate({ id: r.id, status: s })} className="text-xs px-3 py-1 bg-gray-800 rounded-lg hover:bg-gray-700">{s}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {(!data?.data || data.data.length === 0) && <p className="text-gray-500 text-center py-10">No reports</p>}
        </div>
      )}
    </div>
  );
}
