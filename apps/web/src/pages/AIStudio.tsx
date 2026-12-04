import { useState } from 'react';
import { Sparkles, Wand2, Hash, Type, Lightbulb, Calendar, MessageSquare } from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';

const MOCK_TITLES = ['🔥 Intense Gaming Marathon - Can I Win?', '🎵 Live Music Night - Requests Open!', '💪 Morning Fitness Challenge - Join Me!', '📚 Study With Me - Board Prep', '🍳 Cooking paneer tikka live!', '😂 Comedy Open Mic - Roast Session'];

export default function AIStudio() {
  const [activeTool, setActiveTool] = useState('titles');
  const [input, setInput] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const tools = [
    { id: 'titles', icon: Type, label: 'Title Generator' },
    { id: 'descriptions', icon: MessageSquare, label: 'Description Generator' },
    { id: 'hashtags', icon: Hash, label: 'Hashtag Generator' },
    { id: 'ideas', icon: Lightbulb, label: 'Stream Ideas' },
    { id: 'calendar', icon: Calendar, label: 'Content Calendar' },
  ];

  const handleGenerate = () => {
    if (!input.trim()) return;
    setLoading(true);
    setTimeout(() => {
      if (activeTool === 'titles') setResults(MOCK_TITLES);
      else if (activeTool === 'hashtags') setResults(['#StreamIndia', '#LiveStream', '#Creator', '#Gaming', '#Fitness', '#Music', '#Education', '#IndianCreator']);
      else if (activeTool === 'ideas') setResults(['Host a Q&A session with your audience', 'Do a challenge with another creator', 'Behind the scenes of your daily routine', 'Tutorial on your best skill', 'React to trending content', 'Live collaborative art/music']);
      else if (activeTool === 'descriptions') setResults(['Join me for an exciting live session!', 'Hey everyone! Tune in for today\'s special stream.', 'Live and exclusive on StreamIndia!']);
      else if (activeTool === 'calendar') setResults(['Monday: Educational content', 'Wednesday: Community Q&A', 'Friday: Entertainment stream', 'Saturday: Collaborative stream', 'Sunday: Behind the scenes']);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <Sidebar />
      <div className="flex-1 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-6 h-6 text-brand-500" />
          <h1 className="text-2xl font-bold">AI Creator Studio</h1>
        </div>
        <p className="text-gray-500 mb-8">AI-powered tools to help you create better content and grow your audience.</p>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            {tools.map(({ id, icon: Icon, label }) => (
              <button key={id} onClick={() => { setActiveTool(id); setResults([]); setInput(''); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTool === id ? 'bg-brand-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'}`}>
                <Icon className="w-5 h-5" />{label}
              </button>
            ))}
          </div>

          <div className="lg:col-span-3">
            <div className="card">
              <h2 className="text-lg font-semibold mb-4 capitalize">{activeTool.replace(/([A-Z])/g, ' $1')}</h2>
              <div className="mb-4">
                <textarea value={input} onChange={e => setInput(e.target.value)} className="input-field h-24 resize-none" placeholder={
                  activeTool === 'titles' ? 'Describe your stream (e.g., Gaming stream about GTA)' :
                  activeTool === 'hashtags' ? 'Enter your content topic...' :
                  activeTool === 'ideas' ? 'What category are you interested in?' :
                  activeTool === 'descriptions' ? 'Describe your upcoming stream...' :
                  'What type of content do you create?'
                } />
              </div>
              <button onClick={handleGenerate} disabled={loading || !input.trim()} className="btn-primary flex items-center gap-2">
                <Wand2 className="w-4 h-4" />
                {loading ? 'Generating...' : 'Generate'}
              </button>

              {results.length > 0 && (
                <div className="mt-6 space-y-2">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">Results:</h3>
                  {results.map((r, i) => (
                    <div key={i} className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3">
                      <span className="text-sm">{r}</span>
                      <button onClick={() => { navigator.clipboard.writeText(r); }} className="text-xs text-brand-400 hover:text-brand-300">Copy</button>
                    </div>
                  ))}
                </div>
              )}

              {activeTool === 'ideas' && (
                <div className="mt-6 p-4 bg-blue-900/20 border border-blue-800/30 rounded-xl">
                  <p className="text-sm text-blue-400">💡 Tip: For real AI-generated suggestions, configure the OPENAI_API_KEY in your environment variables.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
