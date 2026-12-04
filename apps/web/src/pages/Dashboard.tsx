import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Sidebar from '@/components/layout/Sidebar';
import api from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { Radio, BarChart3, Users, DollarSign, TrendingUp, Eye, Clock, Settings, Plus } from 'lucide-react';

export default function Dashboard() {
  const { data: analytics } = useQuery({ queryKey: ['creatorAnalytics'], queryFn: async () => { const { data } = await api.get('/creator/analytics'); return data.success ? data.data : null; } });
  const { data: earnings } = useQuery({ queryKey: ['creatorEarnings'], queryFn: async () => { const { data } = await api.get('/creator/earnings'); return data.success ? data.data : null; } });
  const { data: streams } = useQuery({ queryKey: ['myStreams'], queryFn: async () => { const { data } = await api.get('/streams/my/streams'); return data.success ? data.data : []; } });

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <Sidebar />
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Creator Dashboard</h1>
          <div className="flex gap-2">
            <a href="/ai-studio" className="btn-secondary text-sm"><Settings className="w-4 h-4 mr-1 inline" />AI Studio</a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card"><div className="flex items-center gap-2 text-gray-400 text-sm mb-1"><Eye className="w-4 h-4" />Total Viewers</div><div className="text-2xl font-bold">{formatNumber(analytics?.totalViewers || 0)}</div></div>
          <div className="card"><div className="flex items-center gap-2 text-gray-400 text-sm mb-1"><TrendingUp className="w-4 h-4" />Followers Gained</div><div className="text-2xl font-bold text-green-400">+{analytics?.followersGained || 0}</div></div>
          <div className="card"><div className="flex items-center gap-2 text-gray-400 text-sm mb-1"><DollarSign className="w-4 h-4" />Total Earnings</div><div className="text-2xl font-bold">{formatCurrency(earnings?.total || 0)}</div></div>
          <div className="card"><div className="flex items-center gap-2 text-gray-400 text-sm mb-1"><DollarSign className="w-4 h-4" />Available</div><div className="text-2xl font-bold text-brand-400">{formatCurrency(earnings?.available || 0)}</div></div>
        </div>

        {/* Earnings Breakdown */}
        {earnings?.breakdown && (
          <div className="card mb-8">
            <h2 className="text-lg font-semibold mb-4">Earnings Breakdown</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {earnings.breakdown.map((b: any) => (
                <div key={b.type} className="bg-gray-800 rounded-xl p-3">
                  <div className="text-xs text-gray-500 capitalize">{b.type.toLowerCase()}</div>
                  <div className="font-semibold">{formatCurrency(b.amount)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Streams */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Streams</h2>
          </div>
          {streams && streams.length > 0 ? (
            <div className="space-y-2">
              {streams.slice(0, 10).map((s: any) => (
                <div key={s.id} className="flex items-center justify-between bg-gray-800 rounded-xl p-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${s.status === 'LIVE' ? 'bg-red-500 animate-pulse' : s.status === 'ENDED' ? 'bg-gray-600' : 'bg-yellow-500'}`} />
                    <div>
                      <div className="text-sm font-medium">{s.title}</div>
                      <div className="text-xs text-gray-500">{s.category?.name || 'Uncategorized'} &middot; {s.status}</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">{formatNumber(s.viewerCount)} viewers</div>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-500 text-center py-6">No streams yet</p>}
        </div>
      </div>
    </div>
  );
}
