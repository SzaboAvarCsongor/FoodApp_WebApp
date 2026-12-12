import React from 'react';
import { Text, View } from 'react-native';
import LiveCourierMap from '../../components/map/LiveCourierMap';
import { ORDER_STATUSES } from '../../utils/orderStatus';
import { isLocationStale } from './orderModel';
import { styles } from './styles';

// Folyamatban lévő rendelés: állapotjelző, élő térkép (ha úton van), tételek, végösszeg
export default function ActiveOrderCard({ order }) {
  const statusInfo = ORDER_STATUSES[order.status] || ORDER_STATUSES.pending;
  const currentStep = statusInfo.step;

  return (
    <View style={[styles.card, styles.cardActive]}>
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

      <View style={styles.progressContainer}>
        {[1, 2, 3, 4].map((step) => {
          const isCompleted = step <= currentStep;
          return (
            <View key={step} style={styles.stepWrapper}>
              <View style={[styles.stepDot, isCompleted && styles.stepDotActive]}>
                <Text style={[styles.stepDotText, isCompleted && styles.stepDotTextActive]}>
                  {step}
                </Text>
              </View>
              {step < 4 && (
                <View style={[styles.stepLine, step < currentStep && styles.stepLineActive]} />
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.stepLabelsRow}>
        <Text style={styles.stepSubLabel}>Elküldve</Text>
        <Text style={styles.stepSubLabel}>Készül</Text>
        <Text style={styles.stepSubLabel}>Futárnál</Text>
        <Text style={styles.stepSubLabel}>Megérkezett</Text>
      </View>

      {order.status === 'on_the_way' && (
        <View style={styles.liveMapWrapper}>
          <View style={styles.liveMapHeader}>
            <Text style={styles.liveMapTitle}>🛵 Futár élő helyzete</Text>
            <Text style={styles.liveMapSub}>
              {!order.courierCoords
                ? 'Helyzet lekérése...'
                : isLocationStale(order)
                  ? 'Utolsó ismert helyzet'
                  : 'Élő GPS jel'}
            </Text>
          </View>
          <View style={styles.liveMapBox}>
            <LiveCourierMap
              courierCoords={order.courierCoords}
              destinationCoords={order.deliveryCoords}
            />
          </View>
        </View>
      )}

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
      </View>
    </View>
  );
}
