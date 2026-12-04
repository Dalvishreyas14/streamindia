import { Link } from 'react-router-dom';
import { Radio, Play, Users, TrendingUp, Sparkles, Heart, ShoppingBag, BookOpen, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/utils';

export default function Landing() {
  const { data: liveStreams } = useQuery({ queryKey: ['liveStreams'], queryFn: async () => { const { data } = await api.get('/streams/live'); return data.success ? data.data : []; } });
  const { data: risingCreators } = useQuery({ queryKey: ['risingCreators'], queryFn: async () => { const { data } = await api.get('/users/creators/risings'); return data.success ? data.data : []; } });

  const categories = [
    { name: 'Gaming', emoji: '🎮', slug: 'gaming', count: 1200 },
    { name: 'Fitness', emoji: '💪', slug: 'fitness', count: 890 },
    { name: 'Music', emoji: '🎵', slug: 'music', count: 756 },
    { name: 'Education', emoji: '📚', slug: 'education', count: 1100 },
    { name: 'Cooking', emoji: '🍳', slug: 'cooking', count: 650 },
    { name: 'Comedy', emoji: '😂', slug: 'comedy', count: 980 },
    { name: 'Business', emoji: '💼', slug: 'business', count: 540 },
    { name: 'Technology', emoji: '💻', slug: 'technology', count: 870 },
    { name: 'Art', emoji: '🎨', slug: 'art', count: 430 },
    { name: 'Entertainment', emoji: '🎤', slug: 'entertainment', count: 720 },
    { name: 'Wellness', emoji: '🧘', slug: 'wellness', count: 380 },
    { name: 'Shopping', emoji: '🛍️', slug: 'shopping', count: 560 },
  ];

  const features = [
    { icon: Radio, title: 'Go Live', desc: 'Start streaming instantly and reach your audience in real-time' },
    { icon: Heart, title: 'Virtual Gifts', desc: 'Receive gifts and tips from your supporters' },
    { icon: Users, title: 'Build Community', desc: 'Create exclusive communities for your followers' },
    { icon: ShoppingBag, title: 'Live Shopping', desc: 'Sell products directly during your livestreams' },
    { icon: BookOpen, title: 'Courses', desc: 'Monetize your skills with paid courses' },
    { icon: Sparkles, title: 'AI Studio', desc: 'AI-powered tools to grow your creator business' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/20 via-gray-950 to-gray-950" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-saffron/10 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-600/10 border border-brand-600/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-brand-400 font-medium">India's Creator-First Platform</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight mb-6">
            Go Live. Build Your<br />
            <span className="bg-gradient-to-r from-brand-500 via-orange-500 to-saffron bg-clip-text text-transparent">Community.</span><br />
            Earn From Your Skills.
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            India's creator-first live platform for gaming, fitness, music, education, entertainment, business and more.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-lg !px-8 !py-3 flex items-center gap-2">
              Start Creating <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/live" className="btn-secondary text-lg !px-8 !py-3 flex items-center gap-2">
              <Play className="w-5 h-5" /> Explore Live
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 mt-12 text-sm text-gray-500">
            <div><span className="text-white font-bold text-2xl">{formatNumber(liveStreams?.length ? liveStreams.length * 120 : 15420)}</span><br />Live Viewers</div>
            <div><span className="text-white font-bold text-2xl">{formatNumber(risingCreators?.length ? risingCreators.length * 340 : 8200)}</span><br />Creators</div>
            <div><span className="text-white font-bold text-2xl">₹{formatNumber(2400000)}</span><br />Paid to Creators</div>
          </div>
        </div>
      </section>

      {/* Live Now */}
      {liveStreams && liveStreams.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" /> Live Now
            </h2>
            <Link to="/live" className="text-brand-400 hover:text-brand-300 text-sm font-medium flex items-center gap-1">View All <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {liveStreams.slice(0, 8).map((stream: any) => (
              <Link key={stream.id} to={`/stream/${stream.id}`} className="card group overflow-hidden !p-0">
                <div className="aspect-video bg-gray-800 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
                  <div className="absolute top-2 left-2 badge-live">LIVE</div>
                  <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded text-xs flex items-center gap-1">
                    <Users className="w-3 h-3" /> {formatNumber(stream.viewerCount)}
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-sm font-bold shrink-0">
                        {stream.creator?.user?.name?.[0] || '?'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{stream.creator?.user?.name}</div>
                        <div className="text-xs text-gray-400 truncate">{stream.title}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {stream.category && <span>{stream.category.emoji} {stream.category.name}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-bold mb-8">Explore Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link key={cat.slug} to={`/categories?cat=${cat.slug}`} className="card text-center hover:border-brand-600/50 group">
              <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{cat.emoji}</div>
              <div className="font-medium text-sm">{cat.name}</div>
              <div className="text-xs text-gray-500">{cat.count} creators</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Rising Creators */}
      {risingCreators && risingCreators.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-center gap-3 mb-8">
            <TrendingUp className="w-6 h-6 text-saffron" />
            <h2 className="text-2xl md:text-3xl font-bold">Rising Creators</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {risingCreators.slice(0, 10).map((cp: any) => (
              <Link key={cp.id} to={`/creator/${cp.user.username}`} className="card text-center group">
                <div className="w-16 h-16 rounded-full bg-brand-600 mx-auto mb-3 flex items-center justify-center text-xl font-bold group-hover:ring-2 ring-brand-500 transition-all">
                  {cp.user.name[0]}
                </div>
                <div className="font-medium text-sm truncate">{cp.user.name}</div>
                <div className="text-xs text-gray-500">@{cp.user.username}</div>
                <div className="text-xs text-brand-400 mt-1">{formatNumber(cp.totalFollowers)} followers</div>
                {cp.categories?.[0] && <div className="text-xs text-gray-500 mt-1">{cp.categories[0].category.emoji} {cp.categories[0].category.name}</div>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-bold mb-12 text-center">Everything You Need to Earn</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card group hover:border-brand-600/50">
              <div className="w-12 h-12 bg-brand-600/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-brand-600/20 transition-colors">
                <Icon className="w-6 h-6 text-brand-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{title}</h3>
              <p className="text-gray-400 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-brand-600/20 via-gray-900 to-saffron/20 rounded-3xl p-12 text-center border border-gray-800">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Earning?</h2>
          <p className="text-gray-400 mb-8 max-w-lg mx-auto">Join thousands of Indian creators who are turning their skills into income on StreamIndia.</p>
          <Link to="/register" className="btn-primary text-lg !px-10 !py-3">Get Started Free</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="font-bold text-lg mb-4">STREAM<span className="text-brand-500">INDIA</span></div>
            <p className="text-gray-500">Go Live. Build Your Community. Earn From Your Skills.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Platform</h4>
            <div className="space-y-2 text-gray-400">
              <Link to="/explore" className="block hover:text-white">Explore</Link>
              <Link to="/live" className="block hover:text-white">Live</Link>
              <Link to="/categories" className="block hover:text-white">Categories</Link>
              <Link to="/store" className="block hover:text-white">Store</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Creators</h4>
            <div className="space-y-2 text-gray-400">
              <Link to="/register" className="block hover:text-white">Become a Creator</Link>
              <Link to="/dashboard" className="block hover:text-white">Creator Dashboard</Link>
              <Link to="/ai-studio" className="block hover:text-white">AI Studio</Link>
              <Link to="/courses" className="block hover:text-white">Courses</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Legal</h4>
            <div className="space-y-2 text-gray-400">
              <Link to="/about" className="block hover:text-white">About</Link>
              <Link to="/terms" className="block hover:text-white">Terms</Link>
              <Link to="/privacy" className="block hover:text-white">Privacy</Link>
              <Link to="/community-guidelines" className="block hover:text-white">Guidelines</Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-8 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          &copy; 2026 StreamIndia. All rights reserved. Made in India.
        </div>
      </footer>
    </div>
  );
}
