import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatNumber } from '@/lib/utils';
import { Radio, Users } from 'lucide-react';

export default function AdminStreams() {
  const { data: streams, isLoading } = useQuery({ queryKey: ['adminStreams'], queryFn: async () => { const { data } = await api.get('/admin/streams'); return data.success ? data.data : []; } });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manage Streams</h1>
      {isLoading ? <div className="flex justify-center py-10"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div> : (
        <div className="space-y-2">
          {streams?.map((s: any) => (
            <div key={s.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${s.status === 'LIVE' ? 'bg-red-500 animate-pulse' : s.status === 'ENDED' ? 'bg-gray-600' : 'bg-yellow-500'}`} />
                <div>
                  <div className="font-medium">{s.title}</div>
                  <div className="text-xs text-gray-500">{s.creator?.user?.name} &middot; {s.category?.name || 'N/A'} &middot; {s.status}</div>
                </div>
              </div>
              <div className="text-sm text-gray-500 flex items-center gap-1"><Users className="w-4 h-4" /> {formatNumber(s.viewerCount)}</div>
            </div>
          ))}
          {(!streams || streams.length === 0) && <p className="text-gray-500 text-center py-10">No streams found</p>}
        </div>
      )}
    </div>
  );
}
