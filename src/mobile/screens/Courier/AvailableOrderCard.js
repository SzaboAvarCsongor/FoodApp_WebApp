import React from 'react';
import { Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { styles } from './styles';

const WAITING_LABELS = {
  ready: '🍽️ Elkészült az étteremben',
  in_preparation: '🍳 Készül az étteremben',
  accepted: '✅ Az étterem elfogadta',
};

// Az étteremnél lévő rendelés: felvehető, ha elkészült
export default function AvailableOrderCard({ order, updating, onAccept }) {
  return (
    <View style={styles.availableCard}>
      <View style={styles.cardTopRow}>
        <Text style={styles.statusPillWait}>
          {WAITING_LABELS[order.status] || '⏳ Várakozik az étterem elfogadására'}
        </Text>
        <Text style={styles.feeText}>+{order.deliveryFee ?? 0} lej díj</Text>
      </View>

      <Text style={styles.restaurantName}>{order.restaurantName}</Text>

      <View style={styles.routeBox}>
        <Text style={styles.routeLine}>
          <Text style={styles.routeLabel}>Honnan: </Text>
          {order.restaurantAddress || 'Étterem címe'}
        </Text>
        <Text style={styles.routeLine}>
          <Text style={styles.routeLabel}>Hova: </Text>
          {order.deliveryAddress || 'Kiszállítási cím'}
        </Text>
        <Text style={styles.routeLine}>
          <Text style={styles.routeLabel}>Címzett: </Text>
          {order.customerName}
        </Text>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.totalText}>Érték: {order.totalAmount} lej</Text>

        {order.status === 'ready' ? (
          <TouchableOpacity style={styles.acceptBtn} onPress={() => onAccept(order.id)} disabled={updating}>
            {updating ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.acceptBtnText}>Rendelés felvétele →</Text>
            )}
          </TouchableOpacity>
        ) : (
          <Text style={styles.waitingText}>Felvétel az elkészülés után</Text>
        )}
      </View>
    </View>
  );
}