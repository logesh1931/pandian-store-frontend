import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, X, ImageIcon } from 'lucide-react';
import API from '../../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Groceries', 'Clothing', 'Electronics', 'Home & Kitchen', 'Health & Beauty', 'Stationery', 'Toys & Games', 'Sports', 'Footwear', 'Others'];
const UNITS = ['piece', 'kg', 'g', 'litre', 'ml', 'dozen', 'pack', 'pair', 'set', 'metre'];

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const [form, setForm] = useState({
    name: '', description: '', price: '', mrp: '',
    category: 'Groceries', subcategory: '', brand: '',
    stock: '', unit: 'piece', tags: '', isActive: 'true'
  });

  useEffect(() => {
    if (isEdit) {
      API.get(`/products/${id}`)
        .then(({ data }) => {
          setForm({
            name: data.name,
            description: data.description,
            price: data.price,
            mrp: data.mrp,
            category: data.category,
            subcategory: data.subcategory || '',
            brand: data.brand || '',
            stock: data.stock,
            unit: data.unit || 'piece',
            tags: data.tags?.join(', ') || '',
            isActive: data.isActive ? 'true' : 'false'
          });
          setExistingImages(data.images || []);
        })
        .catch(() => { toast.error('Product not found'); navigate('/admin/products'); })
        .finally(() => setFetchLoading(false));
    }
  }, [id, isEdit, navigate]);

  const handleImgChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + existingImages.length + imageFiles.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setImageFiles(prev => [...prev, ...files]);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreviews(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (idx) => {
    setImageFiles(prev => prev.filter((_, i) => i !== idx));
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.mrp || !form.stock) {
      return toast.error('Please fill all required fields');
    }
    if (Number(form.price) > Number(form.mrp)) {
      return toast.error('Price cannot be greater than MRP');
    }

    try {
      setLoading(true);
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      imageFiles.forEach(file => formData.append('images', file));

      if (isEdit) {
        await API.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated!');
      } else {
        await API.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product added!');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setLoading(false); }
  };

  const f = (field) => ({
    value: form[field],
    onChange: e => setForm(prev => ({ ...prev, [field]: e.target.value }))
  });

  if (fetchLoading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/products')} className="p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-stone-800">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-stone-500 text-sm">{isEdit ? 'Update product details' : 'Fill in the product information'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-stone-100 p-5 space-y-4">
          <h3 className="font-semibold text-stone-700 border-b border-stone-100 pb-3">Basic Information</h3>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Product Name *</label>
            <input required className="input-field" placeholder="e.g. Tata Salt 1kg" {...f('name')} />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Description *</label>
            <textarea required rows={3} className="input-field resize-none" placeholder="Describe the product..." {...f('description')} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Category *</label>
              <select required className="input-field" {...f('category')}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Subcategory</label>
              <input className="input-field" placeholder="e.g. Dairy, Men's Wear..." {...f('subcategory')} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Brand</label>
              <input className="input-field" placeholder="Brand name" {...f('brand')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Unit</label>
              <select className="input-field" {...f('unit')}>
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Tags (comma-separated)</label>
            <input className="input-field" placeholder="e.g. organic, fresh, imported" {...f('tags')} />
          </div>
        </div>

        {/* Pricing & Stock */}
        <div className="bg-white rounded-xl border border-stone-100 p-5 space-y-4">
          <h3 className="font-semibold text-stone-700 border-b border-stone-100 pb-3">Pricing & Stock</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Selling Price (₹) *</label>
              <input type="number" required min="0" step="0.01" className="input-field" placeholder="0.00" {...f('price')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">MRP (₹) *</label>
              <input type="number" required min="0" step="0.01" className="input-field" placeholder="0.00" {...f('mrp')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Stock Quantity *</label>
              <input type="number" required min="0" className="input-field" placeholder="0" {...f('stock')} />
            </div>
          </div>

          {form.price && form.mrp && Number(form.price) < Number(form.mrp) && (
            <div className="bg-green-50 text-green-700 text-sm px-3 py-2 rounded-lg border border-green-200">
              ✅ Discount: {Math.round(((form.mrp - form.price) / form.mrp) * 100)}% off MRP
            </div>
          )}

          {isEdit && (
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Status</label>
              <select className="input-field w-auto" {...f('isActive')}>
                <option value="true">Active (visible in store)</option>
                <option value="false">Inactive (hidden from store)</option>
              </select>
            </div>
          )}
        </div>

        {/* Images */}
        <div className="bg-white rounded-xl border border-stone-100 p-5 space-y-4">
          <h3 className="font-semibold text-stone-700 border-b border-stone-100 pb-3">Product Images (max 5)</h3>

          {/* Existing images */}
          {existingImages.length > 0 && (
            <div>
              <p className="text-xs text-stone-500 mb-2">Current images:</p>
              <div className="flex gap-2 flex-wrap">
                {existingImages.map((img, i) => {
                  const url = img.url?.startsWith('http') ? img.url : `http://localhost:5000${img.url}`;
                  return (
                    <div key={i} className="w-20 h-20 rounded-lg overflow-hidden border border-stone-200">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* New image previews */}
          {imagePreviews.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {imagePreviews.map((src, i) => (
                <div key={i} className="relative w-20 h-20">
                  <img src={src} alt="" className="w-20 h-20 object-cover rounded-lg border border-stone-200" />
                  <button type="button" onClick={() => removeNewImage(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600">
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-stone-200 rounded-xl p-6 cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
            <div className="w-10 h-10 bg-stone-100 rounded-full flex items-center justify-center">
              {imageFiles.length > 0 ? <ImageIcon size={18} className="text-primary-600" /> : <Upload size={18} className="text-stone-500" />}
            </div>
            <span className="text-sm font-medium text-stone-600">
              {imageFiles.length > 0 ? `${imageFiles.length} file(s) selected` : 'Click to upload images'}
            </span>
            <span className="text-xs text-stone-400">PNG, JPG, WebP up to 5MB each</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleImgChange} />
          </label>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pb-6">
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-outline flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 py-3">
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
