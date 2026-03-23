import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Truck, Store, Clock, ArrowRight, Tag, ChevronRight } from 'lucide-react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { name: 'Groceries', emoji: '🛒', color: 'bg-green-50 border-green-200 text-green-700' },
  { name: 'Clothing', emoji: '👕', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { name: 'Electronics', emoji: '📱', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  { name: 'Home & Kitchen', emoji: '🏠', color: 'bg-amber-50 border-amber-200 text-amber-700' },
  { name: 'Health & Beauty', emoji: '💊', color: 'bg-rose-50 border-rose-200 text-rose-700' },
  { name: 'Stationery', emoji: '📚', color: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
  { name: 'Toys & Games', emoji: '🎮', color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
  { name: 'Footwear', emoji: '👟', color: 'bg-stone-50 border-stone-200 text-stone-700' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/products?limit=8&sort=newest')
      .then(({ data }) => setFeatured(data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="animate-[fadeIn_0.4s_ease]">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-amber-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
              <Tag size={14} /> Now accepting online orders!
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              Pandian Store<br />
              <span className="text-amber-200">Vadipatti</span>
            </h1>
            <p className="text-primary-100 text-lg mb-8 leading-relaxed">
              Your one-stop department store for groceries, clothing, electronics & more. Shop in-store or order online with same-day pickup.
            </p>

            <form onSubmit={handleSearch} className="flex gap-2 mb-8 max-w-lg">
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="flex-1 bg-white/20 border border-white/30 text-white placeholder-white/60 rounded-xl px-4 py-3 focus:outline-none focus:bg-white/30 transition-colors"
              />
              <button type="submit" className="bg-white text-primary-700 font-semibold px-6 py-3 rounded-xl hover:bg-primary-50 transition-colors">
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary bg-white text-primary-700 hover:bg-primary-50 flex items-center gap-2">
                <ShoppingBag size={16} /> Shop Now
              </Link>
              <Link to="/contact" className="border border-white/50 text-white hover:bg-white/10 font-medium px-5 py-2.5 rounded-lg transition-all flex items-center gap-2">
                <Store size={16} /> Find Store
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature badges */}
      <section className="bg-white border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: <Truck size={20} className="text-primary-600" />, title: 'Home Delivery', sub: 'Available daily' },
              { icon: <Store size={20} className="text-primary-600" />, title: 'In-Store Pickup', sub: 'Ready in 2 hours' },
              { icon: <Clock size={20} className="text-primary-600" />, title: 'Online Orders', sub: '10am – 6pm' },
              { icon: <ShoppingBag size={20} className="text-primary-600" />, title: 'Wide Selection', sub: '1000+ products' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-primary-50/50 border border-primary-100">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm shrink-0">{f.icon}</div>
                <div>
                  <div className="text-sm font-semibold text-stone-800">{f.title}</div>
                  <div className="text-xs text-stone-500">{f.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Shop by Category</h2>
          <Link to="/products" className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            See all <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${cat.color} hover:shadow-md transition-all duration-200 text-center group`}
            >
              <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{cat.emoji}</span>
              <span className="text-xs font-semibold leading-tight">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Latest Products</h2>
          <Link to="/products" className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View all <ChevronRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="aspect-square bg-stone-100" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-stone-100 rounded w-1/3" />
                  <div className="h-4 bg-stone-100 rounded" />
                  <div className="h-4 bg-stone-100 rounded w-2/3" />
                  <div className="h-9 bg-stone-100 rounded mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <div className="text-center py-16 text-stone-400">
            <ShoppingBag size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No products yet. Check back soon!</p>
          </div>
        )}
      </section>

      {/* Store Info Banner */}
      <section className="bg-stone-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold mb-4">Visit Us in Vadipatti</h2>
              <p className="text-stone-300 mb-4 leading-relaxed">
                Located on Vadipatti Main Road, we're your neighbourhood one-stop shop for everything your family needs.
              </p>
              <div className="space-y-2 text-sm text-stone-400">
                <p>📍 3XM7+R8C, Vadipatti Main Rd, Vadipatti, Tamil Nadu 625218</p>
                <p>🕐 Monday – Saturday: 8:30 AM – 9:00 PM</p>
                <p>🕐 Sunday: 9:00 AM – 1:00 PM</p>
              </div>
              <Link to="/contact" className="inline-flex mt-6 btn-primary bg-primary-500 hover:bg-primary-400">
                Get Directions
              </Link>
            </div>
            <div className="rounded-2xl overflow-hidden aspect-video bg-stone-700">
              <iframe
                title="Pandian Store Location"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src="https://www.google.com/maps?q=Vadipatti+Main+Road,+Vadipatti,+Tamil+Nadu+625218&output=embed"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
