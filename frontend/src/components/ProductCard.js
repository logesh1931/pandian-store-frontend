import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (product.stock === 0) return;
    try {
      setAdding(true);
      await addToCart(product._id, 1);
      setAdded(true);
      toast.success(`${product.name} added to cart`);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const imgUrl = product.images?.[0]?.url
    ? (product.images[0].url.startsWith('http') ? product.images[0].url : `http://localhost:5000${product.images[0].url}`)
    : `https://placehold.co/300x300/f5f5f4/a8a29e?text=${encodeURIComponent(product.name)}`;

  return (
    <Link to={`/products/${product._id}`} className="card group block hover:shadow-md transition-shadow duration-200">
      <div className="relative overflow-hidden aspect-square bg-stone-50">
        <img
          src={imgUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { e.target.src = `https://placehold.co/300x300/f5f5f4/a8a29e?text=${encodeURIComponent(product.name)}`; }}
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 badge bg-red-500 text-white font-semibold">{discount}% OFF</span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="badge bg-stone-200 text-stone-600 text-sm px-3 py-1">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="p-3">
        <p className="text-xs text-primary-600 font-medium mb-0.5">{product.category}</p>
        <h3 className="text-sm font-semibold text-stone-800 line-clamp-2 leading-snug mb-1">{product.name}</h3>

        {product.brand && <p className="text-xs text-stone-400 mb-1">{product.brand}</p>}

        {product.ratings > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <Star size={11} className="text-amber-400 fill-amber-400" />
            <span className="text-xs text-stone-500">{product.ratings.toFixed(1)} ({product.numReviews})</span>
          </div>
        )}

        <div className="flex items-center gap-2 mb-3">
          <span className="font-bold text-stone-900">₹{product.price.toLocaleString('en-IN')}</span>
          {discount > 0 && <span className="text-xs text-stone-400 line-through">₹{product.mrp.toLocaleString('en-IN')}</span>}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={adding || product.stock === 0}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95 ${
            added ? 'bg-green-500 text-white' :
            product.stock === 0 ? 'bg-stone-100 text-stone-400 cursor-not-allowed' :
            'bg-primary-600 hover:bg-primary-700 text-white'
          }`}
        >
          {added ? <><Check size={15} /> Added!</> : adding ? 'Adding...' : <><ShoppingCart size={15} /> Add to Cart</>}
        </button>
      </div>
    </Link>
  );
}
