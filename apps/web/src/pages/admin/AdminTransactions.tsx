import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DollarSign } from 'lucide-react';

export default function AdminTransactions() {
  const { data, isLoading } = useQuery({ queryKey: ['adminTransactions'], queryFn: async () => { const { data } = await api.get('/admin/transactions'); return data; } });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Transactions</h1>
      {isLoading ? <div className="flex justify-center py-10"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div> : (
        <div className="space-y-2">
          {data?.data?.map((t: any) => (
            <div key={t.id} className="card flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">{t.description || t.type}</div>
                <div className="text-xs text-gray-500">{t.wallet?.user?.name} &middot; {t.type} &middot; {formatDate(t.createdAt)}</div>
              </div>
              <div className="text-right">
                <div className={`font-semibold ${Number(t.amount) >= 0 ? 'text-green-400' : 'text-red-400'}`}>{formatCurrency(Number(t.amount))}</div>
                <div className="text-xs text-gray-500">Fee: {formatCurrency(Number(t.platformFee))}</div>
              </div>
            </div>
          ))}
          {(!data?.data || data.data.length === 0) && <p className="text-gray-500 text-center py-10">No transactions</p>}
        </div>
      )}
    </div>
  );
}
