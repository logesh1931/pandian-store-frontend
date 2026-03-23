import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, Banknote, Store, Truck, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || 'Vadipatti',
    state: user?.address?.state || 'Tamil Nadu',
    pincode: user?.address?.pincode || '625218',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [fulfillmentType, setFulfillmentType] = useState('delivery');

  const deliveryCharge = fulfillmentType === 'delivery' && cart.total < 500 ? 50 : 0;
  const grandTotal = cart.total + deliveryCharge;

  const handlePlaceOrder = async () => {
    if (!address.name || !address.phone || (fulfillmentType === 'delivery' && !address.street))
      return toast.error('Please fill all required fields');

    try {
      setPlacing(true);
      const { data: order } = await API.post('/orders', {
        shippingAddress: address,
        paymentMethod,
        fulfillmentType,
      });

      if (paymentMethod === 'online') {
        // Stripe payment flow
        try {
          const { data: pi } = await API.post('/payment/create-intent', {
            amount: grandTotal,
            orderId: order._id
          });
          // In production, show Stripe Elements here
          // For demo, simulate success
          toast('Redirecting to payment...', { icon: '💳' });
          setTimeout(async () => {
            await API.post('/payment/verify', { paymentIntentId: 'demo', orderId: order._id });
            setOrderId(order._id);
            setStep(3);
          }, 1500);
        } catch {
          toast.error('Payment setup failed. Try Cash on Delivery.');
        }
      } else {
        setOrderId(order._id);
        setStep(3);
        toast.success('Order placed successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (cart.items.length === 0 && step !== 3) {
    navigate('/cart'); return null;
  }

  // Step 3: Success
  if (step === 3) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle size={40} className="text-green-500" />
      </div>
      <h1 className="font-display text-3xl font-bold text-stone-800 mb-2">Order Placed!</h1>
      <p className="text-stone-500 mb-6">Thank you for shopping at Pandian Store. We'll confirm your order shortly.</p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => navigate(`/orders/${orderId}`)} className="btn-primary">Track Order</button>
        <button onClick={() => navigate('/products')} className="btn-outline">Shop More</button>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-6">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {['Address', 'Payment', 'Confirm'].map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${step >= i + 1 ? 'text-primary-600' : 'text-stone-400'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${step >= i + 1 ? 'bg-primary-600 border-primary-600 text-white' : 'border-stone-300'}`}>{i + 1}</div>
              <span className="text-sm font-medium hidden sm:block">{s}</span>
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 ${step > i + 1 ? 'bg-primary-600' : 'bg-stone-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg text-stone-800 mb-4 flex items-center gap-2"><MapPin size={18} className="text-primary-600" /> Delivery / Pickup Details</h2>

              {/* Fulfillment type */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[{ type: 'delivery', label: 'Home Delivery', icon: <Truck size={18} /> }, { type: 'pickup', label: 'In-Store Pickup', icon: <Store size={18} /> }].map(opt => (
                  <button
                    key={opt.type}
                    onClick={() => setFulfillmentType(opt.type)}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all ${fulfillmentType === opt.type ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-stone-200 text-stone-600 hover:border-stone-300'}`}
                  >
                    {opt.icon} {opt.label}
                  </button>
                ))}
              </div>

              {fulfillmentType === 'pickup' && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5 text-sm text-amber-800">
                  📍 Pickup at: 3XM7+R8C, Vadipatti Main Rd, Vadipatti 625218 | Store hours: Mon–Sat 8:30am–9pm
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Full Name *</label>
                  <input className="input-field" value={address.name} onChange={e => setAddress({ ...address, name: e.target.value })} placeholder="Your name" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Phone *</label>
                  <input className="input-field" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} placeholder="+91 XXXXX XXXXX" required />
                </div>
                {fulfillmentType === 'delivery' && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 mb-1">Street Address *</label>
                      <input className="input-field" value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} placeholder="House no, street, area" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">City</label>
                      <input className="input-field" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Pincode</label>
                      <input className="input-field" value={address.pincode} onChange={e => setAddress({ ...address, pincode: e.target.value })} />
                    </div>
                  </>
                )}
              </div>

              <button onClick={() => setStep(2)} className="btn-primary mt-6 w-full py-3">Continue to Payment</button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg text-stone-800 mb-4 flex items-center gap-2"><CreditCard size={18} className="text-primary-600" /> Payment Method</h2>

              <div className="space-y-3 mb-6">
                {[
                  { method: 'cod', label: 'Cash on Delivery', sub: 'Pay when your order arrives', icon: <Banknote size={20} className="text-green-600" /> },
                  { method: 'online', label: 'Online Payment (Stripe)', sub: 'Secure payment via Stripe', icon: <CreditCard size={20} className="text-blue-600" /> },
                ].map(opt => (
                  <button
                    key={opt.method}
                    onClick={() => setPaymentMethod(opt.method)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${paymentMethod === opt.method ? 'border-primary-500 bg-primary-50' : 'border-stone-200 hover:border-stone-300'}`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">{opt.icon}</div>
                    <div>
                      <div className="font-semibold text-stone-800 text-sm">{opt.label}</div>
                      <div className="text-xs text-stone-500">{opt.sub}</div>
                    </div>
                    <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === opt.method ? 'border-primary-600' : 'border-stone-300'}`}>
                      {paymentMethod === opt.method && <div className="w-2.5 h-2.5 bg-primary-600 rounded-full" />}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-outline flex-1">Back</button>
                <button onClick={handlePlaceOrder} disabled={placing} className="btn-primary flex-1 py-3">
                  {placing ? 'Placing Order...' : `Place Order • ₹${grandTotal.toLocaleString('en-IN')}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="card p-5 h-fit">
          <h3 className="font-semibold text-stone-800 mb-4">Order Summary</h3>
          <div className="space-y-2 mb-4">
            {cart.items.map(item => (
              <div key={item.product._id} className="flex justify-between text-sm text-stone-600">
                <span className="line-clamp-1 flex-1">{item.product?.name} × {item.quantity}</span>
                <span className="ml-2 font-medium">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-stone-100 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span><span>₹{cart.total.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Delivery</span>
              <span className={deliveryCharge === 0 ? 'text-green-600 font-medium' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
            </div>
            <div className="flex justify-between font-bold text-stone-900 text-base pt-1">
              <span>Total</span><span>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
