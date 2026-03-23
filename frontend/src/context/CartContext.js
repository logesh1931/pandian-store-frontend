import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [cartLoading, setCartLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) { setCart({ items: [], total: 0 }); return; }
    try {
      setCartLoading(true);
      const { data } = await API.get('/cart');
      setCart(data);
    } catch { setCart({ items: [], total: 0 }); }
    finally { setCartLoading(false); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await API.post('/cart/add', { productId, quantity });
    setCart(data);
    return data;
  };

  const updateQuantity = async (productId, quantity) => {
    const { data } = await API.put('/cart/update', { productId, quantity });
    setCart(data);
  };

  const removeFromCart = async (productId) => {
    await API.delete(`/cart/remove/${productId}`);
    setCart(prev => ({
      ...prev,
      items: prev.items.filter(i => i.product._id !== productId),
      total: prev.items.filter(i => i.product._id !== productId).reduce((s, i) => s + i.price * i.quantity, 0)
    }));
  };

  const clearCart = async () => {
    await API.delete('/cart/clear');
    setCart({ items: [], total: 0 });
  };

  const cartCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, cartLoading, cartCount, addToCart, updateQuantity, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
