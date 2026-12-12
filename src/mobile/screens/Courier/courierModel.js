import { toCoord } from '../../utils/geo';
import { toStatusKey } from '../../utils/orderStatus';

export const MISSING_ADDRESS = 'Cím nem érhető el';

// Google Maps útvonaltervező link a címzetthez (koordináta, ennek hiányában cím alapján)
export const buildMapsUrl = (order) => {
  const { deliveryLatitude: lat, deliveryLongitude: lng, deliveryAddress } = order;

  const hasCoords =
    lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

  const destination = hasCoords
    ? `${lat},${lng}`
    : deliveryAddress && deliveryAddress !== MISSING_ADDRESS
      ? deliveryAddress
      : null;

  if (!destination) return null;

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    destination
  )}&travelmode=driving`;
};

// az API rendelés-objektumából a képernyőnek kényelmes alak
export const normalizeOrder = (order) => {
  const restaurant = Array.isArray(order.restaurants) ? order.restaurants[0] : order.restaurants;
  const customer = Array.isArray(order.profiles) ? order.profiles[0] : order.profiles;

  return {
    id: order.id,
    status: toStatusKey(order.status),
    restaurantName: restaurant?.name || 'Étterem',
    restaurantAddress: restaurant?.address || MISSING_ADDRESS,
    customerName: customer?.full_name || 'Vásárló',
    deliveryAddress: order.delivery_address || MISSING_ADDRESS,
    deliveryLatitude: toCoord(order.delivery_latitude),
    deliveryLongitude: toCoord(order.delivery_longitude),
    deliveryFee: order.delivery_fee,
    totalAmount: order.total_price,
    items: (order.order_items || []).map((orderItem) => {
      const menuItem = Array.isArray(orderItem.menu_items)
        ? orderItem.menu_items[0]
        : orderItem.menu_items;

      return {
        id: orderItem.id,
        name: menuItem?.name || 'Törölt étel',
        quantity: orderItem.quantity,
      };
    }),
  };
};