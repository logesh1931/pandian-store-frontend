import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, Clock } from 'lucide-react';
import API from '../utils/api';

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  processing: 'bg-amber-100 text-amber-700',
  shipped: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/orders/my')
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={56} className="mx-auto text-stone-200 mb-4" />
          <h2 className="font-display text-2xl font-bold text-stone-600 mb-2">No orders yet</h2>
          <p className="text-stone-400 mb-6">Start shopping to see your orders here</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Link key={order._id} to={`/orders/${order._id}`} className="card p-5 block hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-mono text-sm font-semibold text-stone-700">#{order.orderNumber}</span>
                  <span className={`ml-3 badge ${STATUS_COLORS[order.orderStatus] || 'bg-stone-100 text-stone-600'}`}>
                    {order.orderStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <ChevronRight size={18} className="text-stone-400" />
              </div>

              <div className="flex items-center gap-3 text-sm text-stone-500 mb-3">
                <Clock size={13} />
                <span>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <span>•</span>
                <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                <span>•</span>
                <span className="capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {order.items.slice(0, 3).map((item, i) => (
                    <div key={i} className="text-xs bg-stone-50 border border-stone-100 px-2 py-1 rounded-md line-clamp-1 max-w-[120px]">
                      {item.name}
                    </div>
                  ))}
                  {order.items.length > 3 && <span className="text-xs text-stone-400">+{order.items.length - 3} more</span>}
                </div>
                <span className="font-bold text-stone-800">₹{order.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
