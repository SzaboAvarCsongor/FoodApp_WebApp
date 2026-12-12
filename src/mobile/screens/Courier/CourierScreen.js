import React, { useState, useEffect, useCallback } from 'react';
import {
  Text,
  View,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchWithAuth } from '../../services/api';
import usePolling from '../../hooks/usePolling';
import useCourierGps from '../../hooks/useCourierGps';
import { buildMapsUrl, normalizeOrder } from './courierModel';
import ActiveDeliveryCard from './ActiveDeliveryCard';
import AvailableOrderCard from './AvailableOrderCard';
import { styles } from './styles';
import { colors } from '../../theme';

export default function CourierScreen({ onLogout }) {
  const [orders, setOrders] = useState([]);
  const [courierName, setCourierName] = useState('Futár');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const loadCourierProfile = useCallback(async () => {
    try {
      const userDataStr = await AsyncStorage.getItem('userData');
      if (userDataStr) {
        const user = JSON.parse(userDataStr);
        const name = user?.fullName || user?.name;
        if (name) setCourierName(name);
      }
    } catch (e) {
      console.log('Profil betöltési hiba:', e);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchWithAuth('/orders/courier');
      if (!Array.isArray(data)) {
        throw new Error('A szerver érvénytelen rendeléslistát küldött.');
      }
      setOrders(data.map(normalizeOrder));
      setErrorMessage('');
    } catch (error) {
      console.error('Futár rendelések betöltési hiba:', error);
      setErrorMessage(error.message || 'Nem sikerült betölteni a rendeléseket.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCourierProfile();
    loadOrders();
  }, [loadCourierProfile, loadOrders]);

  usePolling(loadOrders, 10000, updatingId === null);

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const handleNavigate = async (order) => {
    const url = buildMapsUrl(order);

    if (!url) {
      Alert.alert(
        'Nincs elérhető cím',
        'Ehhez a rendeléshez nem érhető el szállítási cím vagy koordináta.'
      );
      return;
    }

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Térkép megnyitási hiba:', error);
      Alert.alert('Hiba', 'Nem sikerült megnyitni a Google Maps-et.');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);

      await fetchWithAuth(`/orders/${orderId}/courier-status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: newStatus === 'DELIVERING' ? 'on_the_way' : 'delivered' }
            : o
        )
      );
      setErrorMessage('');

      Alert.alert(
        'Siker! 🛵',
        newStatus === 'DELIVERING'
          ? 'Felvetted a rendelést, indulhat a kiszállítás!'
          : 'A rendelést sikeresen kiszállítottad!'
      );
    } catch (error) {
      console.error('Futár rendelési állapot frissítési hiba:', error);
      setErrorMessage(error.message || 'Nem sikerült frissíteni a rendelés állapotát.');
    } finally {
      setUpdatingId(null);
    }
  };

  const activeDeliveries = orders.filter((o) => o.status === 'on_the_way');
  const restaurantOrders = orders.filter((o) =>
    ['pending', 'accepted', 'in_preparation', 'ready'].includes(o.status)
  );
  const completedOrders = orders.filter((o) => o.status === 'delivered');

  // fontos: a hook a korai `return` (loading) ELŐTT hívódik
  const { sharingGps, gpsDenied } = useCourierGps(activeDeliveries);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Futár felület betöltése...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topHeader}>
        <View>
          <View style={styles.roleRow}>
            <Text style={styles.roleTag}>FUTÁR MÓD 🛵</Text>
            {sharingGps && (
              <View style={styles.gpsLiveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.gpsLiveText}>GPS élő</Text>
              </View>
            )}
          </View>
          <Text style={styles.headerTitle}>Szia, {courierName}!</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Kilépés</Text>
        </TouchableOpacity>
      </View>

      {gpsDenied ? (
        <Text style={styles.errorText}>
          A helymegosztás ki van kapcsolva, ezért a vásárló nem látja a pozíciódat. Engedélyezd a helyhozzáférést a telefon beállításaiban.
        </Text>
      ) : null}

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

        <View style={styles.statsBanner}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{activeDeliveries.length}</Text>
            <Text style={styles.statLabel}>Aktív fuvar</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{restaurantOrders.length}</Text>
            <Text style={styles.statLabel}>Éttermeknél</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{completedOrders.length}</Text>
            <Text style={styles.statLabel}>Teljesítve</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aktív kiszállítás ({activeDeliveries.length})</Text>

          {activeDeliveries.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyBoxText}>
                Nincs folyamatban lévő kiszállításod. Válassz az elérhető rendelések közül!
              </Text>
            </View>
          ) : (
            activeDeliveries.map((order) => (
              <ActiveDeliveryCard
                key={order.id}
                order={order}
                updating={updatingId === order.id}
                onNavigate={handleNavigate}
                onDeliver={(id) => handleStatusChange(id, 'DELIVERED')}
              />
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rendelések az éttermeknél ({restaurantOrders.length})</Text>

          {restaurantOrders.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyBoxText}>Jelenleg nincs rendelés az éttermeknél.</Text>
            </View>
          ) : (
            restaurantOrders.map((order) => (
              <AvailableOrderCard
                key={order.id}
                order={order}
                updating={updatingId === order.id}
                onAccept={(id) => handleStatusChange(id, 'DELIVERING')}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
