import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useSocket, useSocketEvent } from '@/hooks/useSocket';
import api from '@/lib/api';
import { formatNumber, formatCurrency } from '@/lib/utils';
import { Heart, Send, Users, Share2, Gift, DollarSign, Radio, MessageSquare, Shield, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ChatMessage, Gift as GiftType } from '@/types';

export default function StreamPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { socket, joinStream, leaveStream, sendMessage } = useSocket();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [showGiftPanel, setShowGiftPanel] = useState(false);
  const [showTipPanel, setShowTipPanel] = useState(false);
  const [tipAmount, setTipAmount] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { data: stream, isLoading } = useQuery({
    queryKey: ['stream', id],
    queryFn: async () => { const { data } = await api.get(`/streams/${id}`); return data.success ? data.data : null; },
    enabled: !!id,
  });

  const { data: gifts } = useQuery({
    queryKey: ['gifts'],
    queryFn: async () => { const { data } = await api.get('/wallet/gifts'); return data.success ? data.data : []; },
  });

  useEffect(() => {
    if (!id) return;
    joinStream(id);
    return () => { leaveStream(id!); };
  }, [id]);

  useEffect(() => { if (stream) { setViewerCount(stream.viewerCount || 0); setLikeCount(stream.likeCount || 0); } }, [stream]);

  useSocketEvent('new_message', (msg: ChatMessage) => { setMessages(prev => [...prev, msg]); }, socket);
  useSocketEvent('viewer_count', (count: number) => { setViewerCount(count); }, socket);
  useSocketEvent('gift_animation', (gift: any) => { toast(`${gift.emoji} ${gift.name} sent!`, { icon: gift.emoji }); }, socket);
  useSocketEvent('new_like', () => { setLikeCount(prev => prev + 1); }, socket);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSendMessage = () => {
    if (!chatInput.trim() || !user) return;
    const msg = { id: Date.now().toString(), content: chatInput, type: 'text', createdAt: new Date().toISOString(), user: { id: user.id, name: user.name, username: user.username, avatar: user.avatar, role: user.role } };
    sendMessage(id!, msg);
    setChatInput('');
  };

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setLikeCount(prev => prev + 1);
    try { await api.post(`/streams/${id}/like`); } catch {}
  };

  const handleSendGift = async (gift: GiftType) => {
    if (!user || !stream) { toast.error('Please login to send gifts'); return; }
    try {
      await api.post('/wallet/gift', { giftId: gift.id, streamId: id, receiverId: stream.creator.userId, quantity: 1 });
      toast.success(`${gift.emoji} ${gift.name} sent!`);
      setShowGiftPanel(false);
    } catch (err: any) { toast.error(err.response?.data?.error?.message || 'Failed to send gift'); }
  };

  const handleSendTip = async () => {
    if (!user || !stream) { toast.error('Please login to send tips'); return; }
    const amount = parseFloat(tipAmount);
    if (isNaN(amount) || amount <= 0) { toast.error('Enter a valid amount'); return; }
    try {
      await api.post('/wallet/tip', { receiverId: stream.creator.userId, amount, streamId: id });
      toast.success(`₹${amount} tip sent!`);
      setTipAmount('');
      setShowTipPanel(false);
    } catch (err: any) { toast.error(err.response?.data?.error?.message || 'Failed to send tip'); }
  };

  if (isLoading) return <div className="flex items-center justify-center min-h-[80vh]"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div>;
  if (!stream) return <div className="text-center py-20 text-gray-500">Stream not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Video Area */}
        <div className="flex-1">
          <div className="aspect-video bg-gray-900 rounded-2xl overflow-hidden relative">
            <div className="absolute inset-0 flex items-center justify-center">
              {stream.status === 'LIVE' ? (
                <div className="text-center">
                  <Radio className="w-16 h-16 text-red-500 mx-auto mb-4 animate-pulse" />
                  <div className="text-xl font-bold">LIVE</div>
                  <div className="text-gray-400">{stream.title}</div>
                </div>
              ) : (
                <div className="text-center">
                  <Radio className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                  <div className="text-xl font-bold text-gray-400">{stream.status === 'ENDED' ? 'Stream Ended' : 'Starting Soon'}</div>
                </div>
              )}
            </div>
            {stream.status === 'LIVE' && <div className="absolute top-3 left-3 badge-live">LIVE</div>}
            <div className="absolute top-3 right-3 bg-black/60 px-3 py-1 rounded-full text-sm flex items-center gap-1"><Users className="w-4 h-4" /> {formatNumber(viewerCount)}</div>
          </div>
          <div className="mt-4">
            <h1 className="text-xl font-bold mb-2">{stream.title}</h1>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center font-bold">{stream.creator?.user?.name?.[0]}</div>
                <div>
                  <div className="font-medium">{stream.creator?.user?.name}</div>
                  <div className="text-sm text-gray-500">@{stream.creator?.user?.username}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleLike} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm ${liked ? 'bg-brand-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
                  <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} /> {formatNumber(likeCount)}
                </button>
                <button onClick={() => user ? setShowTipPanel(!showTipPanel) : toast.error('Please login')} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm bg-gray-800 text-gray-400 hover:text-white">
                  <DollarSign className="w-4 h-4" /> Tip
                </button>
                <button onClick={() => user ? setShowGiftPanel(!showGiftPanel) : toast.error('Please login')} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm bg-gray-800 text-gray-400 hover:text-white">
                  <Gift className="w-4 h-4" /> Gift
                </button>
                <button className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm bg-gray-800 text-gray-400 hover:text-white">
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          </div>

          {/* Tip Panel */}
          {showTipPanel && (
            <div className="mt-4 card">
              <h3 className="font-semibold mb-3">Send a Tip</h3>
              <div className="flex gap-2 mb-3">
                {[50, 100, 250, 500, 1000].map(amt => (
                  <button key={amt} onClick={() => setTipAmount(amt.toString())} className="px-3 py-1.5 bg-gray-800 rounded-lg text-sm hover:bg-brand-600 transition-colors">₹{amt}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="number" value={tipAmount} onChange={e => setTipAmount(e.target.value)} placeholder="Custom amount" className="input-field flex-1" />
                <button onClick={handleSendTip} className="btn-primary">Send</button>
              </div>
            </div>
          )}

          {/* Gift Panel */}
          {showGiftPanel && gifts && (
            <div className="mt-4 card">
              <h3 className="font-semibold mb-3">Send a Gift</h3>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {gifts.map((g: GiftType) => (
                  <button key={g.id} onClick={() => handleSendGift(g)} className="flex flex-col items-center gap-1 p-3 bg-gray-800 rounded-xl hover:bg-gray-700 transition-colors">
                    <span className="text-2xl">{g.emoji}</span>
                    <span className="text-xs font-medium">{g.name}</span>
                    <span className="text-xs text-gray-500">₹{g.price}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chat */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl h-[500px] flex flex-col">
            <div className="p-3 border-b border-gray-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-500" />
              <span className="font-semibold text-sm">Live Chat</span>
              <span className="text-xs text-gray-500 ml-auto">{messages.length} messages</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.length === 0 && <div className="text-center text-gray-600 text-sm py-8">No messages yet. Say hi!</div>}
              {messages.map((msg) => (
                <div key={msg.id} className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold shrink-0">{msg.user.name[0]}</div>
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-brand-400">{msg.user.name}</span>
                    <p className="text-sm text-gray-300 break-words">{msg.content}</p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            {user ? (
              <div className="p-3 border-t border-gray-800 flex gap-2">
                <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} placeholder="Type a message..." className="input-field !py-2 text-sm" />
                <button onClick={handleSendMessage} className="btn-primary !px-3"><Send className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="p-3 border-t border-gray-800 text-center text-sm text-gray-500">Login to chat</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
