import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Wallet as WalletIcon, TrendingUp, ArrowDown, ArrowUp, Clock, Gift, DollarSign, Star, Phone, BookOpen, ShoppingBag, Users } from 'lucide-react';

export default function Wallet() {
  const [tab, setTab] = useState<'overview' | 'transactions' | 'withdraw'>('overview');

  const { data: wallet, isLoading } = useQuery({ queryKey: ['wallet'], queryFn: async () => { const { data } = await api.get('/wallet'); return data.success ? data.data : null; } });
  const { data: transactions } = useQuery({ queryKey: ['walletTransactions'], queryFn: async () => { const { data } = await api.get('/wallet/transactions'); return data.success ? data.data : []; } });
  const { data: earnings } = useQuery({ queryKey: ['walletEarnings'], queryFn: async () => { const { data } = await api.get('/wallet/earnings'); return data.success ? data.data : null; } });
  const { data: withdrawals } = useQuery({ queryKey: ['withdrawals'], queryFn: async () => { const { data } = await api.get('/wallet/withdrawals'); return data.success ? data.data : []; } });

  const typeIcons: Record<string, any> = { GIFT: Gift, TIP: DollarSign, MEMBERSHIP: Star, SESSION: Phone, COURSE: BookOpen, PRODUCT: ShoppingBag, BRAND_DEAL: Users, WITHDRAWAL: ArrowUp, DEPOSIT: ArrowDown };

  if (isLoading) return <div className="flex items-center justify-center min-h-[80vh]"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Wallet</h1>

      {/* Balance Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card bg-gradient-to-br from-brand-900/30 to-gray-900">
          <div className="text-sm text-gray-400 mb-1">Available Balance</div>
          <div className="text-2xl font-bold">{formatCurrency(wallet?.balance || 0)}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-400 mb-1">Total Earned</div>
          <div className="text-2xl font-bold text-green-400">{formatCurrency(wallet?.totalEarned || 0)}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-400 mb-1">Pending</div>
          <div className="text-2xl font-bold text-yellow-400">{formatCurrency(wallet?.pendingBalance || 0)}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-400 mb-1">This Month</div>
          <div className="text-2xl font-bold">{formatCurrency(wallet?.thisMonth || 0)}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-900 p-1 rounded-xl w-fit">
        {(['overview', 'transactions', 'withdraw'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'}`}>{t}</button>
        ))}
      </div>

      {tab === 'overview' && earnings && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Earnings Breakdown</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { label: 'Gifts', icon: Gift, amount: earnings.breakdown?.find((b: any) => b.type === 'GIFT')?.amount || 0 },
              { label: 'Tips', icon: DollarSign, amount: earnings.breakdown?.find((b: any) => b.type === 'TIP')?.amount || 0 },
              { label: 'Memberships', icon: Star, amount: earnings.breakdown?.find((b: any) => b.type === 'MEMBERSHIP')?.amount || 0 },
              { label: 'Sessions', icon: Phone, amount: earnings.breakdown?.find((b: any) => b.type === 'SESSION')?.amount || 0 },
              { label: 'Courses', icon: BookOpen, amount: earnings.breakdown?.find((b: any) => b.type === 'COURSE')?.amount || 0 },
              { label: 'Products', icon: ShoppingBag, amount: earnings.breakdown?.find((b: any) => b.type === 'PRODUCT')?.amount || 0 },
              { label: 'Brand Deals', icon: Users, amount: earnings.breakdown?.find((b: any) => b.type === 'BRAND_DEAL')?.amount || 0 },
            ].map(({ label, icon: Icon, amount }) => (
              <div key={label} className="card flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-600/10 rounded-xl flex items-center justify-center"><Icon className="w-5 h-5 text-brand-400" /></div>
                <div><div className="text-xs text-gray-500">{label}</div><div className="font-semibold">{formatCurrency(amount)}</div></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'transactions' && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Transactions</h2>
          {transactions && transactions.length > 0 ? (
            <div className="space-y-2">
              {transactions.map((t: any) => {
                const Icon = typeIcons[t.type] || DollarSign;
                return (
                  <div key={t.id} className="card flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center"><Icon className="w-5 h-5 text-gray-400" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{t.description || t.type}</div>
                      <div className="text-xs text-gray-500">{formatDate(t.createdAt)}</div>
                    </div>
                    <div className={`font-semibold ${Number(t.amount) >= 0 ? 'text-green-400' : 'text-red-400'}`}>{Number(t.amount) >= 0 ? '+' : ''}{formatCurrency(Number(t.amount))}</div>
                  </div>
                );
              })}
            </div>
          ) : <p className="text-gray-500 text-center py-10">No transactions yet</p>}
        </div>
      )}

      {tab === 'withdraw' && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Withdraw Money</h2>
          <div className="card mb-4">
            <div className="text-sm text-gray-400 mb-2">Available for withdrawal</div>
            <div className="text-3xl font-bold mb-4">{formatCurrency(wallet?.balance || 0)}</div>
            <p className="text-sm text-gray-500">Withdrawals are processed within 2-3 business days. Minimum withdrawal: ₹100.</p>
          </div>
          {withdrawals && withdrawals.length > 0 && (
            <div>
              <h3 className="font-medium mb-3">Withdrawal History</h3>
              <div className="space-y-2">
                {withdrawals.map((w: any) => (
                  <div key={w.id} className="card flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{formatCurrency(Number(w.amount))} via {w.method}</div>
                      <div className="text-xs text-gray-500">{formatDate(w.createdAt)}</div>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${w.status === 'COMPLETED' ? 'bg-green-900/30 text-green-400' : w.status === 'FAILED' ? 'bg-red-900/30 text-red-400' : 'bg-yellow-900/30 text-yellow-400'}`}>{w.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
