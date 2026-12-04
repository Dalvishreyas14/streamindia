import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Radio, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', becomeCreator: false });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to StreamIndia!');
      navigate('/');
    } catch (err: any) { toast.error(err.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4"><Radio className="w-8 h-8 text-brand-500" /><span className="text-2xl font-bold">STREAM<span className="text-brand-500">INDIA</span></span></Link>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="text-gray-500 mt-1">Start your creator journey today</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Full Name</label>
            <input type="text" value={form.name} onChange={e => update('name', e.target.value)} className="input-field" placeholder="Your name" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Username</label>
            <input type="text" value={form.username} onChange={e => update('username', e.target.value)} className="input-field" placeholder="unique_username" required pattern="[a-zA-Z0-9_]+" minLength={3} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
            <input type="email" value={form.email} onChange={e => update('email', e.target.value)} className="input-field" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1.5">Password</label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)} className="input-field !pr-10" placeholder="Min 6 characters" required minLength={6} />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-800/50 rounded-xl border border-gray-700 hover:border-brand-600/50 transition-colors">
            <input type="checkbox" checked={form.becomeCreator} onChange={e => update('becomeCreator', e.target.checked)} className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-brand-500 focus:ring-brand-500" />
            <div>
              <div className="text-sm font-medium">I want to become a Creator</div>
              <div className="text-xs text-gray-500">Start live streaming and earning from day one</div>
            </div>
          </label>
          <button type="submit" disabled={loading} className="btn-primary w-full !py-3 disabled:opacity-50">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account? <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
