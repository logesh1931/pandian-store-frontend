import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Clock, MapPin, Truck, ShoppingBag, Heart } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-stone-800 to-stone-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Store size={32} className="text-white" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">About Pandian Store</h1>
          <p className="text-stone-300 text-lg max-w-2xl mx-auto">
            Your trusted neighbourhood department store in the heart of Vadipatti, Tamil Nadu.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* Story */}
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="section-title mb-4">Our Story</h2>
            <p className="text-stone-600 leading-relaxed mb-4">
              Pandian Store has been serving the Vadipatti community as a one-stop department store. From fresh groceries to clothing, electronics to household items — we bring everything you need under one roof.
            </p>
            <p className="text-stone-600 leading-relaxed">
              We believe in making quality products accessible to every family in Vadipatti and the surrounding areas. Our store is built on trust, fair pricing, and excellent customer service.
            </p>
          </div>
          <div className="bg-gradient-to-br from-primary-50 to-amber-50 rounded-2xl p-8 border border-primary-100">
            <div className="grid grid-cols-2 gap-4 text-center">
              {[
                { value: '1000+', label: 'Products' },
                { value: '100%', label: 'Genuine' },
                { value: '8', label: 'Categories' },
                { value: '10am–6pm', label: 'Online Orders' },
              ].map(s => (
                <div key={s.label}>
                  <div className="text-2xl font-display font-bold text-primary-700">{s.value}</div>
                  <div className="text-sm text-stone-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <div>
          <h2 className="section-title text-center mb-8">Why Shop With Us</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
            {[
              { icon: <ShoppingBag size={22} className="text-primary-600" />, title: 'Wide Selection', desc: 'Over 1000 products across 8+ categories for all your needs.' },
              { icon: <Truck size={22} className="text-primary-600" />, title: 'Home Delivery', desc: 'We deliver to your doorstep in Vadipatti and nearby areas.' },
              { icon: <Store size={22} className="text-primary-600" />, title: 'In-Store Pickup', desc: 'Order online and pick up from our store within hours.' },
              { icon: <Heart size={22} className="text-primary-600" />, title: 'Community First', desc: 'Proudly serving the Vadipatti community with fair prices.' },
              { icon: <Clock size={22} className="text-primary-600" />, title: 'Long Hours', desc: 'Open Mon–Sat 8:30am–9pm and Sunday 9am–1pm.' },
              { icon: <MapPin size={22} className="text-primary-600" />, title: 'Prime Location', desc: 'Conveniently located on Vadipatti Main Road.' },
            ].map(f => (
              <div key={f.title} className="card p-5 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center mb-3">{f.icon}</div>
                <h3 className="font-semibold text-stone-800 mb-1">{f.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Store Info */}
        <div className="bg-stone-900 text-white rounded-2xl p-8">
          <h2 className="font-display text-2xl font-bold mb-6 text-center">Store Information</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-primary-400 mb-3 text-sm uppercase tracking-wider">Address</h3>
              <p className="text-stone-300 text-sm leading-relaxed">3XM7+R8C, Vadipatti Main Rd,<br />Vadipatti, Tamil Nadu 625218</p>
            </div>
            <div>
              <h3 className="font-semibold text-primary-400 mb-3 text-sm uppercase tracking-wider">Store Hours</h3>
              <div className="text-stone-300 text-sm space-y-1">
                <p>Monday – Saturday: 8:30 AM – 9:00 PM</p>
                <p>Sunday: 9:00 AM – 1:00 PM</p>
                <p className="text-primary-400 mt-2">Online Orders: 10:00 AM – 6:00 PM daily</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link to="/products" className="btn-primary text-base px-8 py-3 inline-flex items-center gap-2">
            <ShoppingBag size={18} /> Start Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
