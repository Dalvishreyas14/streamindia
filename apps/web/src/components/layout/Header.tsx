import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Wallet, User, LogOut, Menu, X, Radio, Plus, Settings } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <Radio className="w-6 h-6 text-brand-500" />
            <span className="text-xl font-bold tracking-tight">STREAM<span className="text-brand-500">INDIA</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/live', label: 'Live' },
              { to: '/explore', label: 'Explore' },
              { to: '/categories', label: 'Categories' },
            ].map(({ to, label }) => (
              <Link key={to} to={to} className="px-3 py-2 text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/search" className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg"><Search className="w-5 h-5" /></Link>
          {user ? (
            <>
              <Link to="/notifications" className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg relative">
                <Bell className="w-5 h-5" />
              </Link>
              <Link to="/wallet" className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg"><Wallet className="w-5 h-5" /></Link>
              {(user.role === 'CREATOR' || user.role === 'ADMIN') && (
                <Link to="/dashboard" className="hidden sm:flex btn-primary text-sm !px-3 !py-1.5">
                  <Plus className="w-4 h-4 mr-1" />Dashboard
                </Link>
              )}
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg">
                  <User className="w-5 h-5" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-gray-800 border border-gray-700 rounded-xl shadow-xl py-2">
                    <Link to={`/creator/${user.username}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-700" onClick={() => setMenuOpen(false)}>
                      <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-sm font-bold">{user.name[0]}</div>
                      <div className="text-left"><div className="text-sm font-medium">{user.name}</div><div className="text-xs text-gray-400">@{user.username}</div></div>
                    </Link>
                    <hr className="border-gray-700 my-1" />
                    {user.role === 'ADMIN' && <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-700" onClick={() => setMenuOpen(false)}><Settings className="w-4 h-4" />Admin</Link>}
                    <Link to="/wallet" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-700" onClick={() => setMenuOpen(false)}><Wallet className="w-4 h-4" />Wallet</Link>
                    <button onClick={() => { logout(); setMenuOpen(false); }} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-gray-700 w-full"><LogOut className="w-4 h-4" />Logout</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost text-sm">Login</Link>
              <Link to="/register" className="btn-primary text-sm !px-4 !py-1.5">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
