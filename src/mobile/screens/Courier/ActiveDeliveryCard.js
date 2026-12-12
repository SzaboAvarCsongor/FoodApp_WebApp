import React from 'react';
import { Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { styles } from './styles';

// Aktív kiszállítás: címek, navigáció, tételek, "Kiszállítva" gomb
export default function ActiveDeliveryCard({ order, updating, onNavigate, onDeliver }) {
  return (
    <View style={styles.activeCard}>
      <View style={styles.cardTopRow}>
        <Text style={styles.statusPillActive}>🛵 Kiszállítás folyamatban</Text>
        <Text style={styles.feeText}>+{order.deliveryFee ?? 0} lej díj</Text>
      </View>

      <Text style={styles.restaurantName}>{order.restaurantName}</Text>

      <View style={styles.routeBox}>
        <Text style={styles.routeLine}>
          <Text style={styles.routeLabel}>Felvétel: </Text>
          {order.restaurantAddress || 'Étterem címe'}
        </Text>
        <Text style={styles.routeLine}>
          <Text style={styles.routeLabel}>Címzett: </Text>
          {order.customerName || 'Vásárló'} — {order.deliveryAddress || 'Kiszállítási cím'}
        </Text>
      </View>

      <TouchableOpacity style={styles.navBtn} onPress={() => onNavigate(order)}>
        <Text style={styles.navBtnText}>🧭 Navigáció a címzetthez</Text>
      </TouchableOpacity>

      <View style={styles.itemsList}>
        {order.items?.map((item, idx) => (
          <Text key={idx} style={styles.itemText}>
            • {item.quantity}x {item.name}
          </Text>
        ))}
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.totalText}>Fizetendő: {order.totalAmount} lej</Text>

        <TouchableOpacity
          style={styles.deliverBtn}
          onPress={() => onDeliver(order.id)}
          disabled={updating}
        >
          {updating ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.deliverBtnText}>Kiszállítva ✓</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}