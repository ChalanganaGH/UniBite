import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const CART_UI_KEY = 'unibite_cart_ui_state';

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => {
    try {
      const saved = sessionStorage.getItem(CART_UI_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(CART_UI_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const addItem = (food, quantity = 1) => {
    if (!food.effectively_available && (!food.is_available || Number(food.stock_quantity) <= 0)) {
      showToast(`${food.name} is currently unavailable.`, 'error');
      return false;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.id === food.id);
      const maxStock = Math.min(20, Number(food.stock_quantity || 20));
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        if (nextQty === existing.quantity) {
          showToast(`Maximum available stock (${maxStock}) reached for ${food.name}.`, 'info');
          return prev;
        }
        return prev.map((i) =>
          i.id === food.id ? { ...i, quantity: nextQty, stock_quantity: food.stock_quantity } : i
        );
      }
      return [
        ...prev,
        {
          id: food.id,
          name: food.name,
          price: Number(food.price),
          image_url: food.image_url,
          prep_time_minutes: Number(food.prep_time_minutes || 5),
          stock_quantity: Number(food.stock_quantity || 20),
          category_name: food.category_name || '',
          quantity: Math.min(maxStock, quantity),
        },
      ];
    });
    showToast(`Added ${food.name} to cart.`);
    return true;
  };

  const updateQuantity = (id, delta) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const maxStock = Math.min(20, Number(item.stock_quantity || 20));
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return { ...item, quantity: Math.min(maxStock, next) };
        })
        .filter(Boolean)
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);

  const syncWithLatestMenu = (latestFoodList) => {
    const map = new Map(latestFoodList.map((f) => [f.id, f]));
    setItems((prev) =>
      prev.map((item) => {
        const latest = map.get(item.id);
        if (!latest) return { ...item, unavailable: true };
        const avail = Boolean(latest.is_available) && Number(latest.stock_quantity) > 0;
        return {
          ...item,
          price: Number(latest.price),
          stock_quantity: Number(latest.stock_quantity),
          prep_time_minutes: Number(latest.prep_time_minutes),
          unavailable: !avail,
          exceedsStock: avail && item.quantity > Number(latest.stock_quantity),
        };
      })
    );
  };

  const summary = useMemo(() => {
    const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const hasUnavailable = items.some((i) => i.unavailable || i.exceedsStock);
    return { itemCount, subtotal: Number(subtotal.toFixed(2)), hasUnavailable };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        syncWithLatestMenu,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
