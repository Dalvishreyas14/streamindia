import { Link } from 'react-router-dom';
import { Home, Radio, BarChart3, Users, ShoppingBag, BookOpen, MessageCircle, Settings } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function Sidebar() {
  const { user } = useAuth();
  const isCreator = user?.role === 'CREATOR' || user?.role === 'ADMIN';

  const links = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    ...(isCreator ? [
      { to: '/dashboard/streams', icon: Radio, label: 'Streams' },
      { to: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
      { to: '/dashboard/memberships', icon: Users, label: 'Memberships' },
      { to: '/dashboard/store', icon: ShoppingBag, label: 'Store' },
      { to: '/dashboard/courses', icon: BookOpen, label: 'Courses' },
      { to: '/dashboard/communities', icon: MessageCircle, label: 'Communities' },
    ] : []),
    ...(user?.role === 'ADMIN' ? [{ to: '/admin', icon: Settings, label: 'Admin Panel' }] : []),
  ];

  return (
    <aside className="hidden lg:block w-64 shrink-0 border-r border-gray-800 bg-gray-900/50 min-h-[calc(100vh-4rem)] p-4">
      <nav className="space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-colors">
            <Icon className="w-5 h-5" />{label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
