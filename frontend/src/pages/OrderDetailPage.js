import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, CreditCard, CheckCircle, Clock, Truck, XCircle } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
const STATUS_LABELS = { placed: 'Order Placed', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled' };

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    API.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      setCancelling(true);
      const { data } = await API.put(`/orders/${id}/cancel`);
      setOrder(data);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    } finally { setCancelling(false); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
  if (!order) return null;

  const isCancelled = order.orderStatus === 'cancelled';
  const canCancel = ['placed', 'confirmed'].includes(order.orderStatus);
  const currentStep = STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate('/orders')} className="flex items-center gap-2 text-stone-500 hover:text-stone-700 mb-6 text-sm">
        <ArrowLeft size={16} /> Back to Orders
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-800">Order #{order.orderNumber}</h1>
          <p className="text-stone-500 text-sm mt-0.5">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        {canCancel && (
          <button onClick={handleCancel} disabled={cancelling} className="flex items-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            <XCircle size={15} /> {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-5">
          {/* Status tracker */}
          {!isCancelled ? (
            <div className="card p-5">
              <h3 className="font-semibold text-stone-800 mb-4 flex items-center gap-2"><Package size={16} className="text-primary-600" /> Order Status</h3>
              <div className="space-y-3">
                {STATUS_STEPS.map((s, i) => (
                  <div key={s} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${i <= currentStep ? 'bg-primary-600' : 'bg-stone-200'}`}>
                      {i < currentStep ? <CheckCircle size={14} className="text-white" /> : i === currentStep ? <Clock size={14} className="text-white" /> : <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                    <div className={`text-sm ${i <= currentStep ? 'font-medium text-stone-800' : 'text-stone-400'}`}>{STATUS_LABELS[s]}</div>
                    {i === currentStep && <span className="badge bg-primary-100 text-primary-700 text-xs ml-auto">Current</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card p-5 bg-red-50 border border-red-200">
              <div className="flex items-center gap-2 text-red-700"><XCircle size={18} /> <span className="font-semibold">Order Cancelled</span></div>
            </div>
          )}

          {/* Items */}
          <div className="card p-5">
            <h3 className="font-semibold text-stone-800 mb-4">Items Ordered</h3>
            <div className="space-y-3">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-stone-50 last:border-0">
                  <div className="w-12 h-12 rounded-lg bg-stone-100 flex items-center justify-center shrink-0">
                    {item.image ? <img src={item.image.startsWith('http') ? item.image : `http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-cover rounded-lg" /> : <Package size={18} className="text-stone-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate">{item.name}</p>
                    <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-stone-800">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary sidebar */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2"><CreditCard size={15} className="text-primary-600" /> Payment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-stone-600"><span>Method</span><span className="font-medium">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}</span></div>
              <div className="flex justify-between text-stone-600"><span>Status</span>
                <span className={`font-medium capitalize ${order.paymentStatus === 'paid' ? 'text-green-600' : order.paymentStatus === 'failed' ? 'text-red-600' : 'text-amber-600'}`}>{order.paymentStatus}</span>
              </div>
              <div className="flex justify-between text-stone-600"><span>Subtotal</span><span>₹{order.itemsTotal?.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between text-stone-600"><span>Delivery</span><span>{order.deliveryCharge === 0 ? 'Free' : `₹${order.deliveryCharge}`}</span></div>
              <div className="flex justify-between font-bold text-stone-900 border-t pt-2 mt-1"><span>Total</span><span>₹{order.totalAmount.toLocaleString('en-IN')}</span></div>
            </div>
          </div>

          <div className="card p-4">
            <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
              <Truck size={15} className="text-primary-600" />
              {order.fulfillmentType === 'pickup' ? 'Pickup' : 'Delivery'} Details
            </h3>
            {order.fulfillmentType === 'pickup' ? (
              <p className="text-sm text-stone-600">3XM7+R8C, Vadipatti Main Rd, Vadipatti 625218</p>
            ) : (
              <div className="text-sm text-stone-600 space-y-1">
                <p className="font-medium text-stone-800">{order.shippingAddress?.name}</p>
                <p>{order.shippingAddress?.phone}</p>
                <p className="flex items-start gap-1.5 mt-1"><MapPin size={13} className="text-primary-500 mt-0.5 shrink-0" />
                  <span>{order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pincode}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
