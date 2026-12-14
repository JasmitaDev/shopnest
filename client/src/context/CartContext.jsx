import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const EMPTY = { items: [], itemsTotal: 0, shipping: 0, tax: 0, grandTotal: 0 };
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY);

  const refresh = useCallback(() => {
    if (!user) return setCart(EMPTY);
    return api.get('/cart').then((r) => setCart(r.data.cart));
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const setQty = (productId, qty) => api.put('/cart/items', { productId, qty }).then((r) => setCart(r.data.cart));
  const qtyOf = (productId) => cart.items.find((i) => i.product._id === productId)?.qty || 0;
  const count = cart.items.reduce((n, i) => n + i.qty, 0);

  return <CartContext.Provider value={{ cart, count, setQty, qtyOf, refresh }}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
