import { useState } from 'react';

// A kosár állapota és műveletei (korábban az App.js-ben).
export default function useCart() {
  const [items, setItems] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [pendingAdd, setPendingAdd] = useState(null);

  const add = (item, itemRestaurant) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setRestaurant(itemRestaurant || null);
  };

  // Másik étterem tételénél nem ad hozzá, hanem megerősítést kér (false-szal tér vissza).
  const addToCart = (item, itemRestaurant) => {
    const isOtherRestaurant =
      items.length > 0 &&
      restaurant &&
      itemRestaurant &&
      String(restaurant.id) !== String(itemRestaurant.id);

    if (isOtherRestaurant) {
      setPendingAdd({ item, restaurant: itemRestaurant });
      return false;
    }

    add(item, itemRestaurant);
    return true;
  };

  const confirmReplace = () => {
    if (!pendingAdd) return;
    setItems([{ ...pendingAdd.item, quantity: 1 }]);
    setRestaurant(pendingAdd.restaurant || null);
    setPendingAdd(null);
  };

  const cancelReplace = () => setPendingAdd(null);

  const updateQuantity = (itemId, change) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== itemId) return item;
          const newQty = item.quantity + change;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        })
        .filter(Boolean)
    );
  };

  const removeItem = (itemId) => setItems((prev) => prev.filter((item) => item.id !== itemId));

  const clear = () => {
    setItems([]);
    setRestaurant(null);
  };

  // újrarendelésnél a teljes kosarat lecseréli
  const replaceWith = (newRestaurant, newItems) => {
    setItems(newItems);
    setRestaurant(newRestaurant);
  };

  return {
    items,
    restaurant,
    pendingAdd,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    deliveryFee: restaurant?.delivery_fee != null ? Number(restaurant.delivery_fee) : undefined,
    addToCart,
    confirmReplace,
    cancelReplace,
    updateQuantity,
    removeItem,
    clear,
    replaceWith,
  };
}