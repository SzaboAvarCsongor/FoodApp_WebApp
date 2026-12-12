import React from 'react';
import { Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import ReviewCard from '../../components/ReviewCard';
import { ORDER_STATUSES } from '../../utils/orderStatus';
import { colors } from '../../theme';
import { styles } from './styles';

// Korábbi (kiszállított vagy lemondott) rendelés: tételek, végösszeg, újrarendelés, értékelés
export default function PastOrderCard({ order, isReviewed, reorderingId, onReorder, onReviewed }) {
  const statusInfo = ORDER_STATUSES[order.status] || ORDER_STATUSES.delivered;
  const busy = reorderingId !== null;

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.cardTopInfo}>
          <Text style={styles.restaurantName}>{order.restaurantName || 'Étterem'}</Text>
          <Text style={styles.orderDate}>{order.createdAt}</Text>
        </View>

        <View style={[styles.statusPill, { backgroundColor: statusInfo.pill.bg }]}>
          <Text style={[styles.statusPillText, { color: statusInfo.pill.fg }]}>
            {statusInfo.label}
          </Text>
        </View>
      </View>

      <View style={styles.itemsBlock}>
        {order.items?.map((item, idx) => (
          <View key={idx} style={styles.itemRow}>
            <Text style={styles.itemText}>
              {item.quantity} × {item.name}
            </Text>
            <Text style={styles.itemPrice}>{item.price * item.quantity} lej</Text>
          </View>
        ))}
      </View>

      <View style={styles.orderBottom}>
        <View>
          <Text style={styles.orderTotal}>Összesen: {order.totalAmount} lej</Text>
          {order.deliveryFee != null && (
            <Text style={styles.orderFee}>szállítás {order.deliveryFee} lej</Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.reorderBtn}
          onPress={() => onReorder(order)}
          disabled={busy}
          activeOpacity={0.8}
        >
          {reorderingId === order.id ? (
            <ActivityIndicator color={colors.primary} size="small" />
          ) : (
            <Text style={styles.reorderBtnText}>Újrarendelés</Text>
          )}
        </TouchableOpacity>
      </View>

      {order.status === 'delivered' &&
        (isReviewed ? (
          <View style={styles.reviewDone}>
            <Text style={styles.reviewDoneText}>✓ Értékelted ezt a rendelést</Text>
          </View>
        ) : (
          <View style={styles.reviewBlock}>
            <ReviewCard orderId={order.id} onSubmitted={onReviewed} />
          </View>
        ))}
    </View>
  );
}
