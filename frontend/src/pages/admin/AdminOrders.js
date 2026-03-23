import React, { useState, useEffect, useCallback } from 'react';
import { ChevronDown, Search, ShoppingBag } from 'lucide-react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  processing: 'bg-amber-100 text-amber-700',
  shipped: 'bg-purple-100 text-purple-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const ALL_STATUSES = ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (filterStatus) params.set('status', filterStatus);
      const { data } = await API.get(`/admin/orders?${params}`);
      setOrders(data.orders);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [page, filterStatus]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      setUpdatingStatus(orderId);
      await API.put(`/admin/orders/${orderId}/status`, { status: newStatus, note: `Status updated to ${newStatus} by admin` });
      toast.success('Order status updated');
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
    } catch { toast.error('Update failed'); }
    finally { setUpdatingStatus(null); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-stone-800">Orders</h1>
          <p className="text-stone-500 text-sm">{total} order{total !== 1 ? 's' : ''} total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-stone-100 p-4 flex flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => { setFilterStatus(''); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${!filterStatus ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
          >
            All
          </button>
          {ALL_STATUSES.map(s => (
            <button
              key={s}
              onClick={() => { setFilterStatus(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${filterStatus === s ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
            >
              {s.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 flex items-center justify-center">
              <div className="w-7 h-7 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
          ) : orders.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider border-b border-stone-100">
                <tr>
                  <th className="px-4 py-3 text-left">Order #</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Items</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Payment</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {orders.map(order => (
                  <React.Fragment key={order._id}>
                    <tr
                      className="hover:bg-stone-50 transition-colors cursor-pointer"
                      onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <ChevronDown size={14} className={`text-stone-400 transition-transform ${expandedOrder === order._id ? 'rotate-180' : ''}`} />
                          <span className="font-mono font-semibold text-stone-700">#{order.orderNumber}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-stone-800">{order.user?.name || 'N/A'}</div>
                        <div className="text-xs text-stone-400">{order.user?.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-stone-500">{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</td>
                      <td className="px-4 py-3">
                        <span className={`badge text-xs ${order.fulfillmentType === 'pickup' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                          {order.fulfillmentType === 'pickup' ? '🏪 Pickup' : '🚚 Delivery'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs">
                          <span className="capitalize font-medium text-stone-700">{order.paymentMethod === 'cod' ? 'COD' : 'Online'}</span>
                          <span className={`ml-1.5 badge text-xs ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                            {order.paymentStatus}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-stone-800">
                        ₹{order.totalAmount?.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-center" onClick={e => e.stopPropagation()}>
                        <select
                          value={order.orderStatus}
                          onChange={e => handleStatusUpdate(order._id, e.target.value)}
                          disabled={updatingStatus === order._id || order.orderStatus === 'cancelled'}
                          className={`text-xs rounded-lg px-2 py-1 border font-medium cursor-pointer disabled:cursor-not-allowed ${STATUS_COLORS[order.orderStatus]} border-current/20`}
                        >
                          {ALL_STATUSES.map(s => (
                            <option key={s} value={s} className="bg-white text-stone-800 capitalize">{s.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-stone-400 text-xs whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>

                    {/* Expanded Row */}
                    {expandedOrder === order._id && (
                      <tr>
                        <td colSpan="8" className="px-4 py-3 bg-stone-50 border-t border-stone-100">
                          <div className="grid sm:grid-cols-2 gap-4 text-sm">
                            {/* Items */}
                            <div>
                              <p className="font-semibold text-stone-700 mb-2">Order Items</p>
                              <div className="space-y-2">
                                {order.items?.map((item, i) => (
                                  <div key={i} className="flex justify-between text-stone-600">
                                    <span>{item.name} × {item.quantity}</span>
                                    <span className="font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                                  </div>
                                ))}
                                <div className="border-t border-stone-200 pt-2 flex justify-between font-semibold text-stone-800">
                                  <span>Total</span>
                                  <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                            </div>

                            {/* Delivery */}
                            <div>
                              <p className="font-semibold text-stone-700 mb-2">
                                {order.fulfillmentType === 'pickup' ? 'Pickup Info' : 'Delivery Address'}
                              </p>
                              {order.fulfillmentType === 'pickup' ? (
                                <p className="text-stone-600">3XM7+R8C, Vadipatti Main Rd, Vadipatti 625218</p>
                              ) : (
                                <div className="text-stone-600 space-y-0.5">
                                  <p className="font-medium text-stone-800">{order.shippingAddress?.name}</p>
                                  <p>{order.shippingAddress?.phone}</p>
                                  <p>{order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
                                  <p>{order.shippingAddress?.state} – {order.shippingAddress?.pincode}</p>
                                </div>
                              )}
                              {order.notes && (
                                <p className="mt-2 text-stone-500 italic text-xs">Note: {order.notes}</p>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-16 text-center text-stone-400">
              <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">No orders found</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-stone-100">
            {[...Array(pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === i + 1 ? 'bg-primary-600 text-white' : 'border border-stone-200 text-stone-600 hover:bg-stone-50'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
