import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Star, Check, Truck, Store, Package } from 'lucide-react';
import API from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    API.get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const getImgUrl = (img) => img?.url
    ? (img.url.startsWith('http') ? img.url : `http://localhost:5000${img.url}`)
    : `https://placehold.co/600x600/f5f5f4/a8a29e?text=${encodeURIComponent(product?.name || 'Product')}`;

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      setAdding(true);
      await addToCart(product._id, qty);
      setAdded(true);
      toast.success('Added to cart!');
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding to cart');
    } finally { setAdding(false); }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    try {
      await API.post(`/products/${id}/review`, { rating: reviewRating, comment: reviewText });
      toast.success('Review submitted!');
      setReviewText('');
      const { data } = await API.get(`/products/${id}`);
      setProduct(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    }
  };

  const discount = product?.mrp > product?.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="animate-pulse grid md:grid-cols-2 gap-8">
        <div className="aspect-square bg-stone-100 rounded-2xl" />
        <div className="space-y-4">
          <div className="h-6 bg-stone-100 rounded w-1/3" />
          <div className="h-8 bg-stone-100 rounded" />
          <div className="h-4 bg-stone-100 rounded w-1/2" />
          <div className="h-12 bg-stone-100 rounded" />
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-stone-500 hover:text-stone-700 mb-6 text-sm">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-stone-50 mb-3 border border-stone-100">
            <img
              src={getImgUrl(product.images?.[selectedImg])}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = `https://placehold.co/600x600/f5f5f4/a8a29e?text=${encodeURIComponent(product.name)}`; }}
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImg(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${selectedImg === i ? 'border-primary-500' : 'border-stone-200'}`}
                >
                  <img src={getImgUrl(img)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-start justify-between mb-2">
            <span className="badge bg-primary-100 text-primary-700">{product.category}</span>
            {product.stock > 0 ? (
              <span className="badge bg-green-100 text-green-700 flex items-center gap-1"><Check size={11} /> In Stock ({product.stock})</span>
            ) : (
              <span className="badge bg-red-100 text-red-700">Out of Stock</span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-display font-bold text-stone-900 mb-2">{product.name}</h1>

          {product.brand && <p className="text-stone-500 text-sm mb-3">Brand: <span className="font-medium text-stone-700">{product.brand}</span></p>}

          {product.ratings > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={16} className={s <= Math.round(product.ratings) ? 'text-amber-400 fill-amber-400' : 'text-stone-300'} />
                ))}
              </div>
              <span className="text-sm text-stone-500">{product.ratings.toFixed(1)} ({product.numReviews} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6 py-4 border-y border-stone-100">
            <span className="text-3xl font-bold text-stone-900">₹{product.price.toLocaleString('en-IN')}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-stone-400 line-through">₹{product.mrp.toLocaleString('en-IN')}</span>
                <span className="badge bg-red-100 text-red-600 font-semibold">{discount}% OFF</span>
              </>
            )}
          </div>

          <p className="text-stone-600 text-sm leading-relaxed mb-6">{product.description}</p>

          {/* Quantity & Actions */}
          {product.stock > 0 && (
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-stone-700">Quantity:</span>
                <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center text-stone-600 hover:bg-stone-50 text-lg font-medium">−</button>
                  <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-9 h-9 flex items-center justify-center text-stone-600 hover:bg-stone-50 text-lg font-medium">+</button>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={handleAddToCart} disabled={adding} className={`flex-1 btn-primary flex items-center justify-center gap-2 ${added ? 'bg-green-600 hover:bg-green-700' : ''}`}>
                  {added ? <><Check size={16} /> Added!</> : adding ? 'Adding...' : <><ShoppingCart size={16} /> Add to Cart</>}
                </button>
                <button onClick={handleBuyNow} className="flex-1 btn-outline">Buy Now</button>
              </div>
            </div>
          )}

          {/* Delivery info */}
          <div className="space-y-2 p-4 bg-stone-50 rounded-xl text-sm">
            <div className="flex items-center gap-2 text-stone-600"><Truck size={15} className="text-primary-600" /> Home delivery available</div>
            <div className="flex items-center gap-2 text-stone-600"><Store size={15} className="text-primary-600" /> In-store pickup at Vadipatti</div>
            <div className="flex items-center gap-2 text-stone-600"><Package size={15} className="text-primary-600" /> Free delivery on orders above ₹500</div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12">
        <h2 className="section-title mb-6">Customer Reviews</h2>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Existing reviews */}
          <div className="space-y-4">
            {product.reviews?.length > 0 ? product.reviews.slice(0, 5).map((r, i) => (
              <div key={i} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-xs">{r.name[0]}</div>
                    <span className="font-medium text-sm text-stone-800">{r.name}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => <Star key={s} size={12} className={s <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-stone-200'} />)}
                  </div>
                </div>
                <p className="text-sm text-stone-600">{r.comment}</p>
              </div>
            )) : <p className="text-stone-400 text-sm">No reviews yet. Be the first!</p>}
          </div>

          {/* Write review */}
          {user && (
            <div className="card p-5">
              <h3 className="font-semibold mb-4 text-stone-800">Write a Review</h3>
              <form onSubmit={submitReview} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-stone-700 mb-1 block">Rating</label>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button" onClick={() => setReviewRating(s)}>
                        <Star size={24} className={s <= reviewRating ? 'text-amber-400 fill-amber-400' : 'text-stone-300 hover:text-amber-300'} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-stone-700 mb-1 block">Comment</label>
                  <textarea
                    value={reviewText}
                    onChange={e => setReviewText(e.target.value)}
                    required
                    rows={3}
                    className="input-field resize-none"
                    placeholder="Share your experience..."
                  />
                </div>
                <button type="submit" className="btn-primary w-full">Submit Review</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
