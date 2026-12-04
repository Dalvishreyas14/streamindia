import { Link, useLocation } from 'react-router-dom';
import { Home, Radio, Plus, MessageSquare, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function MobileNav() {
  const { user } = useAuth();
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const items = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/live', icon: Radio, label: 'Live' },
    { to: user ? '/create' : '/login', icon: Plus, label: 'Create', special: true },
    { to: '/explore', icon: MessageSquare, label: 'Explore' },
    { to: user ? `/creator/${user.username}` : '/login', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-xl border-t border-gray-800 md:hidden">
      <div className="flex items-center justify-around h-16">
        {items.map(({ to, icon: Icon, label, special }) => (
          <Link key={label} to={to} className={`flex flex-col items-center gap-0.5 px-3 py-1 ${special ? '-mt-4' : ''} ${isActive(to) ? 'text-brand-500' : 'text-gray-500'}`}>
            {special ? (
              <div className="w-12 h-12 bg-brand-600 rounded-full flex items-center justify-center shadow-lg shadow-brand-600/30"><Icon className="w-6 h-6" /></div>
            ) : (
              <Icon className="w-5 h-5" />
            )}
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
