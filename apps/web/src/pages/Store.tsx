import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { ShoppingBag, Plus, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Store() {
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useQuery({ queryKey: ['products'], queryFn: async () => { const { data } = await api.get('/products'); return data.success ? data.data : []; } });
  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: async () => { const { data } = await api.get('/products/cart/items'); return data.success ? data.data : null; } });

  const addToCart = useMutation({
    mutationFn: async (productId: string) => { await api.post('/products/cart/add', { productId }); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['cart'] }); toast.success('Added to cart!'); },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Failed'),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2"><ShoppingBag className="w-7 h-7" /> Store</h1>
        {cart && <div className="btn-secondary flex items-center gap-2 text-sm"><ShoppingCart className="w-4 h-4" /> {cart.items?.length || 0} items</div>}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card"><div className="h-40 skeleton mb-3" /><div className="h-4 skeleton w-2/3 mb-2" /><div className="h-3 skeleton w-1/3" /></div>)}</div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p: any) => (
            <div key={p.id} className="card group">
              <div className="h-48 bg-gray-800 rounded-xl mb-3 flex items-center justify-center">
                <ShoppingBag className="w-12 h-12 text-gray-700" />
              </div>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{p.description || 'No description'}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="text-lg font-bold text-brand-400">{formatCurrency(p.price)}</div>
                <button onClick={() => addToCart.mutate(p.id)} disabled={p.stock <= 0} className="btn-primary text-sm !px-3 !py-1.5 disabled:opacity-50">
                  {p.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>
              <div className="text-xs text-gray-500 mt-1">{p.stock} in stock</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20"><ShoppingBag className="w-16 h-16 text-gray-700 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-400 mb-2">No Products Yet</h3><p className="text-gray-600">Check back later for creator products.</p></div>
      )}
    </div>
  );
}
