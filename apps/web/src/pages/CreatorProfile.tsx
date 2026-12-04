import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { formatNumber, formatCurrency } from '@/lib/utils';
import { BadgeCheck, Users, Calendar, ExternalLink, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreatorProfile() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: creator, isLoading } = useQuery({
    queryKey: ['creator', username],
    queryFn: async () => { const { data } = await api.get(`/users/username/${username}`); return data.success ? data.data : null; },
    enabled: !!username,
  });

  const followMutation = useMutation({
    mutationFn: async () => { const { data } = await api.post(`/users/${creator?.id}/follow`); return data.data; },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['creator', username] }); toast.success('Updated!'); },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[80vh]"><div className="w-8 h-8 border-2 border-gray-600 border-t-brand-500 rounded-full animate-spin" /></div>;
  if (!creator) return <div className="text-center py-20 text-gray-500">Creator not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card mb-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-brand-600 flex items-center justify-center text-3xl font-bold shrink-0">
            {creator.name[0]}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="text-2xl font-bold">{creator.name}</h1>
              {creator.isVerified && <BadgeCheck className="w-5 h-5 text-blue-400" />}
            </div>
            <div className="text-gray-500 mb-3">@{creator.username}</div>
            {creator.bio && <p className="text-gray-400 mb-3 max-w-lg">{creator.bio}</p>}
            <div className="flex items-center justify-center sm:justify-start gap-6 text-sm">
              <div><span className="font-bold">{formatNumber(creator._count?.followers || 0)}</span> <span className="text-gray-500">Followers</span></div>
              <div><span className="font-bold">{formatNumber(creator._count?.following || 0)}</span> <span className="text-gray-500">Following</span></div>
              {creator.creatorProfile && <div><span className="font-bold">{formatNumber(creator.creatorProfile.totalFollowers)}</span> <span className="text-gray-500">Subscribers</span></div>}
            </div>
          </div>
          {user && user.id !== creator.id && (
            <button onClick={() => followMutation.mutate()} className="btn-primary">
              {creator.isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {creator.creatorProfile?.courses?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Courses</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {creator.creatorProfile.courses.map((c: any) => (
              <div key={c.id} className="card">
                <h3 className="font-medium mb-1">{c.title}</h3>
                <div className="text-sm text-gray-500 mb-2">{c.studentCount} students &middot; {c.rating}★</div>
                <div className="text-brand-400 font-bold">{formatCurrency(c.price)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {creator.creatorProfile?.products?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {creator.creatorProfile.products.map((p: any) => (
              <div key={p.id} className="card">
                <h3 className="font-medium mb-1">{p.name}</h3>
                <div className="text-sm text-gray-500 mb-2">{p.stock} in stock</div>
                <div className="text-brand-400 font-bold">{formatCurrency(p.price)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {creator.creatorProfile?.communities?.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Communities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {creator.creatorProfile.communities.map((c: any) => (
              <div key={c.id} className="card">
                <h3 className="font-medium">{c.name}</h3>
                <div className="text-sm text-gray-500">{c.memberCount} members</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
