import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from './screens/Home/HomeScreen';
import AuthScreen from './screens/Auth/AuthScreen';
import RestaurantDetailScreen from './screens/RestaurantDetail/RestaurantDetailScreen';
import CartScreen from './screens/Cart/CartScreen';
import OrdersScreen from './screens/Orders/OrdersScreen';
import CourierScreen from './screens/Courier/CourierScreen';
import ProfileScreen from './screens/Profile/ProfileScreen';
import AddressPickerModal from './components/map/AddressPickerModal';
import ReplaceCartModal from './components/ReplaceCartModal';
import useNavigationStack from './hooks/useNavigationStack';
import useCart from './hooks/useCart';
import useDeliveryAddress from './hooks/useDeliveryAddress';
import { fetchWithAuth } from './services/api';
import { clearSession, setSessionExpiredHandler } from './services/session';

const isCourier = (user) =>
  typeof user?.role === 'string' && user.role.toUpperCase() === 'COURIER';

export default function App() {
  const { currentScreen, navigateTo, goBack, resetTo } = useNavigationStack('home');
  const cart = useCart();
  const delivery = useDeliveryAddress();
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
  const [userId, setUserId] = useState(null);

  // Induláskor ellenőrizzük a munkamenetet (szükség esetén megújítja a tokent),
  // futárnál pedig rögtön a futár képernyő nyílik meg.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [[, userData], [, token]] = await AsyncStorage.multiGet(['userData', 'userToken']);
        if (!userData || !token) return;

        const savedUser = JSON.parse(userData);
        setUserId(savedUser?.id ?? null);

        try {
          await fetchWithAuth('/auth/me');
        } catch (e) {
          if (e.sessionExpired) return; // a kezelő már a belépéshez irányított
          // egyéb hiba (pl. nincs net): marad a mentett felhasználó
        }

        if (isCourier(savedUser)) resetTo('courier');
      } catch (e) {
        console.log('Munkamenet-visszaállítási hiba:', e);
      }
    };
    restoreSession();
  }, []);

  // Lejárt munkamenetnél vissza a belépéshez (a kosár is üres lesz).
  useEffect(() => {
    setSessionExpiredHandler(() => {
      cart.clear();
      setUserId(null);
      resetTo('auth');
      Alert.alert('Lejárt munkamenet', 'Kérjük, jelentkezz be újra.');
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const handleAuthSuccess = (user) => {
    setUserId(user?.id ?? null);
    resetTo(isCourier(user) ? 'courier' : 'home');
  };

  const handleLogout = async () => {
    await clearSession();
    cart.clear();
    setUserId(null);
    resetTo('auth');
  };

  const selectRestaurant = (id) => {
    setSelectedRestaurantId(id);
    navigateTo('restaurant');
  };

  const applyReorder = (restaurant, items) => {
    cart.replaceWith(restaurant, items);
    navigateTo('cart');
  };

  const handleReorder = (restaurant, items) => {
    if (cart.items.length === 0) {
      applyReorder(restaurant, items);
      return;
    }
    Alert.alert(
      'Kosár felülírása?',
      'A kosarad jelenlegi tartalma törlődik, és helyébe a korábbi rendelés tételei kerülnek.',
      [
        { text: 'Mégse', style: 'cancel' },
        { text: 'Felülírás', style: 'destructive', onPress: () => applyReorder(restaurant, items) },
      ]
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />

        {currentScreen === 'courier' && <CourierScreen onLogout={handleLogout} />}

        <View style={[styles.root, currentScreen !== 'home' && styles.hidden]}>
          <HomeScreen
            userId={userId}
            active={currentScreen === 'home'}
            cartCount={cart.count}
            deliveryAddress={delivery.address}
            onOpenAddressPicker={delivery.openPicker}
            onNavigateToProfile={() => navigateTo('profile')}
            onNavigateToCart={() => navigateTo('cart')}
            onNavigateToOrders={() => navigateTo('orders')}
            onSelectRestaurant={selectRestaurant}
          />
        </View>

        {currentScreen === 'auth' && <AuthScreen onNavigateToHome={handleAuthSuccess} />}

        {currentScreen === 'restaurant' && (
          <RestaurantDetailScreen
            restaurantId={selectedRestaurantId}
            cartCount={cart.count}
            cartItems={cart.items}
            cartRestaurantId={cart.restaurant?.id}
            onBack={goBack}
            onNavigateToCart={() => navigateTo('cart')}
            onAddToCart={cart.addToCart}
            onUpdateQuantity={cart.updateQuantity}
          />
        )}

        {currentScreen === 'cart' && (
          <CartScreen
            cartItems={cart.items}
            restaurantId={cart.restaurant?.id}
            deliveryFee={cart.deliveryFee}
            deliveryAddress={delivery.address}
            deliveryCoords={delivery.coords}
            onOpenAddressPicker={delivery.openPicker}
            onDeliveryAddressChange={delivery.editAddressText}
            onUpdateQuantity={cart.updateQuantity}
            onRemoveItem={cart.removeItem}
            onClearCart={cart.clear}
            onBack={goBack}
            onBrowseRestaurants={() => resetTo('home')}
            onOrderSuccess={() => resetTo('orders', ['home'])}
          />
        )}

        {currentScreen === 'orders' && (
          <OrdersScreen onBack={goBack} onReorder={handleReorder} />
        )}

        {currentScreen === 'profile' && (
          <ProfileScreen
            onBack={goBack}
            onNavigateToAuth={() => navigateTo('auth')}
            onNavigateToOrders={() => navigateTo('orders')}
            onNavigateToCart={() => navigateTo('cart')}
            onSaveAddress={(address) => delivery.confirmAddress({ address, coords: null })}
            onLogout={handleLogout}
          />
        )}

        <AddressPickerModal
          visible={delivery.pickerVisible}
          initialAddress={delivery.address}
          initialCoords={delivery.coords}
          onClose={delivery.closePicker}
          onConfirmAddress={delivery.confirmAddress}
        />

        <ReplaceCartModal
          visible={cart.pendingAdd !== null}
          restaurantName={cart.restaurant?.name}
          onCancel={cart.cancelReplace}
          onConfirm={cart.confirmReplace}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  root: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
});
