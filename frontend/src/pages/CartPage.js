import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { cart, cartLoading, updateQuantity, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleRemove = async (productId, name) => {
    try {
      await removeFromCart(productId);
      toast.success(`${name} removed`);
    } catch { toast.error('Error removing item'); }
  };

  const handleQtyChange = async (productId, qty) => {
    try { await updateQuantity(productId, qty); }
    catch (err) { toast.error(err.response?.data?.message || 'Error updating cart'); }
  };

  const deliveryCharge = cart.total >= 500 || cart.items.length === 0 ? 0 : 50;
  const grandTotal = cart.total + deliveryCharge;

  if (cartLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
    </div>
  );

  if (cart.items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <ShoppingBag size={64} className="mx-auto text-stone-200 mb-4" />
      <h2 className="font-display text-2xl font-bold text-stone-700 mb-2">Your cart is empty</h2>
      <p className="text-stone-400 mb-6">Add some items from our store to get started.</p>
      <Link to="/products" className="btn-primary inline-flex items-center gap-2">
        <ShoppingBag size={16} /> Continue Shopping
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-6">Shopping Cart ({cart.items.length} item{cart.items.length !== 1 ? 's' : ''})</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {cart.items.map(item => {
            const p = item.product;
            if (!p) return null;
            const imgUrl = p.images?.[0]?.url
              ? (p.images[0].url.startsWith('http') ? p.images[0].url : `http://localhost:5000${p.images[0].url}`)
              : `https://placehold.co/80x80/f5f5f4/a8a29e?text=${encodeURIComponent(p.name || '')}`;

            return (
              <div key={item.product._id} className="card p-4 flex gap-4">
                <Link to={`/products/${p._id}`} className="w-20 h-20 rounded-lg overflow-hidden bg-stone-50 shrink-0">
                  <img src={imgUrl} alt={p.name} className="w-full h-full object-cover" onError={e => { e.target.src = `https://placehold.co/80x80/f5f5f4/a8a29e`; }} />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link to={`/products/${p._id}`} className="font-semibold text-stone-800 text-sm hover:text-primary-600 line-clamp-2">{p.name}</Link>
                  <p className="text-xs text-stone-400 mt-0.5">{p.category}</p>
                  <p className="font-bold text-stone-900 mt-1">₹{item.price.toLocaleString('en-IN')} <span className="text-xs font-normal text-stone-400">per unit</span></p>
                </div>

                <div className="flex flex-col items-end justify-between shrink-0">
                  <button onClick={() => handleRemove(p._id, p.name)} className="text-stone-300 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>

                  <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                    <button onClick={() => handleQtyChange(p._id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center text-stone-500 hover:bg-stone-50">
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => handleQtyChange(p._id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center text-stone-500 hover:bg-stone-50">
                      <Plus size={13} />
                    </button>
                  </div>

                  <p className="font-bold text-primary-700 text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24">
            <h3 className="font-display font-bold text-lg text-stone-800 mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal ({cart.items.length} items)</span>
                <span>₹{cart.total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery charge</span>
                {deliveryCharge === 0 ? (
                  <span className="text-green-600 font-medium">FREE</span>
                ) : (
                  <span>₹{deliveryCharge}</span>
                )}
              </div>
              {deliveryCharge > 0 && (
                <p className="text-xs text-stone-400">Add ₹{500 - cart.total} more for free delivery</p>
              )}
              <div className="border-t border-stone-100 pt-3 flex justify-between font-bold text-stone-900">
                <span>Total</span>
                <span className="text-lg">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {user ? (
              <button onClick={() => navigate('/checkout')} className="btn-primary w-full mt-5 flex items-center justify-center gap-2 py-3">
                Proceed to Checkout <ArrowRight size={16} />
              </button>
            ) : (
              <Link to="/login" state={{ from: '/cart' }} className="btn-primary w-full mt-5 flex items-center justify-center gap-2 py-3">
                Login to Checkout
              </Link>
            )}

            <Link to="/products" className="block text-center text-primary-600 text-sm mt-3 hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
