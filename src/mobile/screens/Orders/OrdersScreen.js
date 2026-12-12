import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { fetchWithAuth } from '../../services/api';
import usePolling from '../../hooks/usePolling';
import ScreenHeader from '../../components/ui/ScreenHeader';
import { normalizeOrder } from './orderModel';
import ActiveOrderCard from './ActiveOrderCard';
import PastOrderCard from './PastOrderCard';
import { styles } from './styles';
import { colors } from '../../theme';

export default function OrdersScreen({ onBack, onReorder }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [reorderingId, setReorderingId] = useState(null);
  const [reviewedIds, setReviewedIds] = useState([]);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await fetchWithAuth('/orders');
      if (!Array.isArray(data)) {
        throw new Error('A szerver érvénytelen rendeléslistát küldött.');
      }
      setOrders(data.map(normalizeOrder));
      setErrorMessage('');
    } catch (error) {
      console.error('Rendelések betöltési hiba:', error);
      setErrorMessage(error.message || 'Nem sikerült betölteni a rendeléseket.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const handleReorder = async (order) => {
    if (reorderingId !== null) return;

    if (!order.restaurantId) {
      Alert.alert('Hiba', 'Ehhez a rendeléshez nem azonosítható az étterem.');
      return;
    }

    setReorderingId(order.id);
    try {
      const [restaurant, menu] = await Promise.all([
        fetchWithAuth(`/restaurants/${order.restaurantId}`),
        fetchWithAuth(`/restaurants/${order.restaurantId}/menu`),
      ]);
      if (!Array.isArray(menu)) throw new Error('Érvénytelen menü.');

      const menuById = new Map(menu.map((m) => [String(m.id), m]));
      const cartItems = [];
      const unavailable = [];

      order.items.forEach((item) => {
        const current = menuById.get(String(item.menuItemId));
        if (current) {
          cartItems.push({ ...current, quantity: item.quantity });
        } else {
          unavailable.push(item.name);
        }
      });

      if (cartItems.length === 0) {
        Alert.alert('Nem elérhető', 'A rendelés tételei már nem szerepelnek az étlapon.');
        return;
      }

      if (unavailable.length > 0) {
        Alert.alert(
          'Néhány tétel nem elérhető',
          `Nem kerültek a kosárba: ${unavailable.join(', ')}.`
        );
      }

      onReorder?.(
        {
          id: order.restaurantId,
          name: restaurant?.name || order.restaurantName,
          delivery_fee: restaurant?.delivery_fee,
        },
        cartItems
      );
    } catch (error) {
      console.error('Újrarendelés hiba:', error);
      Alert.alert('Hiba', 'Nem sikerült betölteni a rendelést. Próbáld újra.');
    } finally {
      setReorderingId(null);
    }
  };

  const handleReviewed = (orderId) => {
    setReviewedIds((prev) => (prev.includes(orderId) ? prev : [...prev, orderId]));
  };

  usePolling(loadOrders, 10000);

  const activeOrders = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled');
  const pastOrders = orders.filter((o) => o.status === 'delivered' || o.status === 'cancelled');

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Rendelések betöltése...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="Rendeléseim" onBack={onBack} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        {errorMessage ? (
          <Text style={styles.errorText}>
            {errorMessage} Húzd le a listát az újrapróbálkozáshoz.
          </Text>
        ) : null}

        {activeOrders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Folyamatban lévő rendelés</Text>
            {activeOrders.map((order) => (
              <ActiveOrderCard key={order.id} order={order} />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Korábbi rendelések</Text>

          {pastOrders.length === 0 && activeOrders.length === 0 && !errorMessage ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📜</Text>
              <Text style={styles.emptyTitle}>Még nem adtál le rendelést</Text>
              <Text style={styles.emptySubtitle}>A korábbi rendeléseidet itt fogod megtalálni.</Text>
            </View>
          ) : (
            pastOrders.map((order) => (
              <PastOrderCard
                key={order.id}
                order={order}
                isReviewed={order.isReviewed || reviewedIds.includes(order.id)}
                reorderingId={reorderingId}
                onReorder={handleReorder}
                onReviewed={handleReviewed}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
