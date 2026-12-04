import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { Users, Radio, DollarSign, AlertTriangle, ShoppingBag, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['adminDashboard'], queryFn: async () => { const { data } = await api.get('/admin/dashboard'); return data.success ? data.data : null; } });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div>;

  const stats = [
    { label: 'Total Users', value: data?.totalUsers || 0, icon: Users, color: 'text-blue-400' },
    { label: 'Creators', value: data?.totalCreators || 0, icon: TrendingUp, color: 'text-green-400' },
    { label: 'Live Streams', value: data?.totalLiveStreams || 0, icon: Radio, color: 'text-red-400' },
    { label: 'Revenue', value: formatCurrency(data?.totalRevenue || 0), icon: DollarSign, color: 'text-brand-400' },
    { label: 'Products', value: data?.totalProducts || 0, icon: ShoppingBag, color: 'text-purple-400' },
    { label: 'Pending Reports', value: data?.totalReports || 0, icon: AlertTriangle, color: 'text-yellow-400' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1"><Icon className={`w-4 h-4 ${color}`} />{label}</div>
            <div className="text-2xl font-bold">{value}</div>
          </div>
        ))}
      </div>
      {data?.recentTransactions && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent Transactions</h2>
          <div className="space-y-2">
            {data.recentTransactions.slice(0, 10).map((t: any) => (
              <div key={t.id} className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3 text-sm">
                <div>
                  <div className="font-medium">{t.description || t.type}</div>
                  <div className="text-xs text-gray-500">{t.type} &middot; {new Date(t.createdAt).toLocaleDateString()}</div>
                </div>
                <div className={`font-semibold ${Number(t.amount) >= 0 ? 'text-green-400' : 'text-red-400'}`}>{formatCurrency(Number(t.amount))}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
