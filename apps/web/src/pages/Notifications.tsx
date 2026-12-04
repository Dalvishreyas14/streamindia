import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Bell, CheckCheck } from 'lucide-react';

export default function Notifications() {
  const queryClient = useQueryClient();
  const { data: notifications, isLoading } = useQuery({ queryKey: ['notifications'], queryFn: async () => { const { data } = await api.get('/notifications'); return data; } });

  const markAllRead = useMutation({
    mutationFn: async () => { await api.post('/notifications/read'); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const items = notifications?.data || [];
  const unreadCount = notifications?.unreadCount || 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Bell className="w-6 h-6" /> Notifications {unreadCount > 0 && <span className="text-sm bg-brand-600 text-white px-2 py-0.5 rounded-full">{unreadCount}</span>}</h1>
        {unreadCount > 0 && <button onClick={() => markAllRead.mutate()} className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1"><CheckCheck className="w-4 h-4" /> Mark all read</button>}
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="card h-16" />)}</div>
      ) : items.length > 0 ? (
        <div className="space-y-2">
          {items.map((n: any) => (
            <div key={n.id} className={`card flex items-start gap-3 ${!n.isRead ? 'border-brand-600/30 bg-brand-600/5' : ''}`}>
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center shrink-0 text-sm">
                {n.type === 'GIFT_RECEIVED' ? '🎁' : n.type === 'TIP_RECEIVED' ? '💰' : n.type === 'NEW_FOLLOWER' ? '👤' : n.type === 'NEW_SUBSCRIBER' ? '⭐' : '🔔'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{n.title}</div>
                <div className="text-sm text-gray-500">{n.message}</div>
                <div className="text-xs text-gray-600 mt-1">{formatDate(n.createdAt)}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20"><Bell className="w-16 h-16 text-gray-700 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-400">No notifications</h3></div>
      )}
    </div>
  );
}
