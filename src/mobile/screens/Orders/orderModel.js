import { toPoint } from '../../utils/geo';
import { toStatusKey } from '../../utils/orderStatus';

// a futár jele elavult, ha 90 másodpercnél régebbi (pl. háttérbe került az app)
export const isLocationStale = (order) =>
  order.courierLocationAt
    ? Date.now() - new Date(order.courierLocationAt).getTime() > 90000
    : false;

// az API rendelés-objektumából a képernyőnek kényelmes alak
export const normalizeOrder = (order) => {
  const restaurant = Array.isArray(order.restaurants) ? order.restaurants[0] : order.restaurants;

  return {
    id: order.id,
    restaurantId: order.restaurant_id ?? restaurant?.id ?? null,
    restaurantName: restaurant?.name || 'Étterem',
    status: toStatusKey(order.status),
    createdAt: order.created_at ? new Date(order.created_at).toLocaleString('hu-HU') : '',
    totalAmount: order.total_price,
    deliveryFee: order.delivery_fee ?? null,
    isReviewed: Array.isArray(order.reviews)
      ? order.reviews.length > 0
      : Boolean(order.reviews || order.review),
    courierCoords: toPoint(order.courier_latitude, order.courier_longitude),
    deliveryCoords: toPoint(order.delivery_latitude, order.delivery_longitude),
    courierLocationAt: order.courier_location_updated_at ?? null,
    items: (order.order_items || []).map((orderItem) => {
      const menuItem = Array.isArray(orderItem.menu_items)
        ? orderItem.menu_items[0]
        : orderItem.menu_items;

      return {
        id: orderItem.id,
        menuItemId: orderItem.menu_item_id ?? menuItem?.id ?? null,
        name: menuItem?.name || 'Törölt étel',
        quantity: orderItem.quantity,
        price: orderItem.price_at_time,
      };
    }),
  };
};