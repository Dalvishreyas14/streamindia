import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Radio, AlertTriangle, DollarSign, Grid3X3, Shield } from 'lucide-react';

export default function AdminLayout() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const links = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/streams', icon: Radio, label: 'Streams' },
    { to: '/admin/reports', icon: AlertTriangle, label: 'Reports' },
    { to: '/admin/transactions', icon: DollarSign, label: 'Transactions' },
    { to: '/admin/categories', icon: Grid3X3, label: 'Categories' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-950">
      <aside className="w-64 shrink-0 border-r border-gray-800 bg-gray-900/50 p-4">
        <div className="flex items-center gap-2 mb-6 px-3">
          <Shield className="w-6 h-6 text-brand-500" />
          <span className="font-bold">Admin Panel</span>
        </div>
        <nav className="space-y-1">
          {links.map(({ to, icon: Icon, label, exact }) => (
            <Link key={to} to={to} className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-colors ${(exact ? isActive(to) : location.pathname.startsWith(to)) ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              <Icon className="w-5 h-5" />{label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6"><Outlet /></main>
    </div>
  );
}
