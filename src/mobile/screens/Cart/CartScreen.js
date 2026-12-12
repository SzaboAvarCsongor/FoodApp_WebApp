import React, { useEffect, useState } from 'react';
import {
  Text,
  View,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchWithAuth } from '../../services/api';
import { styles } from './styles';
import ScreenHeader from '../../components/ui/ScreenHeader';

const DEFAULT_DELIVERY_FEE = 790;

const roundMoney = (value) => Math.round(Number(value) * 100) / 100;

export default function CartScreen({
  cartItems = [],
  restaurantId,
  deliveryFee: propDeliveryFee,
  deliveryAddress: propDeliveryAddress,
  deliveryCoords,
  onOpenAddressPicker,
  onDeliveryAddressChange,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBack,
  onBrowseRestaurants,
  onOrderSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [addressText, setAddressText] = useState(propDeliveryAddress || '');

  useEffect(() => {
    setAddressText(propDeliveryAddress || '');
    setErrorMessage('');
  }, [propDeliveryAddress]);

  const effectiveDeliveryFee = propDeliveryFee ?? DEFAULT_DELIVERY_FEE;
  const deliveryFee = cartItems.length > 0 ? roundMoney(effectiveDeliveryFee) : 0;
  const itemsTotal = roundMoney(
    cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)
  );
  const grandTotal = roundMoney(itemsTotal + deliveryFee);

  const handleCheckout = async () => {
    if (cartItems.length === 0 || loading) return;

    if (!restaurantId) {
      setErrorMessage('Nem sikerült azonosítani az éttermet. Térj vissza az étlaphoz, és próbáld újra.');
      return;
    }

    if (!addressText.trim()) {
      setErrorMessage('Add meg vagy válaszd ki a térképen a szállítási címedet.');
      return;
    }

    const hasMatchingCoords =
      propDeliveryAddress?.trim() === addressText.trim() &&
      Number.isFinite(deliveryCoords?.latitude) &&
      Number.isFinite(deliveryCoords?.longitude);
    const orderCoords = hasMatchingCoords ? deliveryCoords : null;

    setLoading(true);
    setErrorMessage('');

    try {
      const orderPayload = {
        restaurant_id: restaurantId,
        delivery_address: addressText.trim(),
        delivery_latitude: orderCoords?.latitude ?? null,
        delivery_longitude: orderCoords?.longitude ?? null,
        delivery_fee: deliveryFee,
        total_price: grandTotal,
        total_calories: cartItems.reduce(
          (sum, item) => sum + Number(item.calories || 0) * item.quantity,
          0
        ),
        items: cartItems.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
      };

      await fetchWithAuth('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });

      try {
        await AsyncStorage.multiSet([
          ['deliveryAddress', addressText.trim()],
          ['deliveryCoords', JSON.stringify(orderCoords)],
        ]);
      } catch (error) {
        console.error('Mentett cím frissítési hiba:', error);
      }

      onClearCart?.();
      setOrderPlaced(true);
    } catch (error) {
      console.error('Rendelési hiba:', error);
      setErrorMessage('A rendelést nem sikerült leadni. Ellenőrizd a kapcsolatot, és próbáld újra.');
    } finally {
      setLoading(false);
    }
  };

  const handleOrderDone = () => {
    setOrderPlaced(false);
    if (onOrderSuccess) {
      onOrderSuccess();
    } else {
      onBack?.();
    }
  };

  const handleDecrease = (item) => {
    if (item.quantity > 1) {
      onUpdateQuantity?.(item.id, -1);
    } else {
      onRemoveItem?.(item.id);
    }
  };

  if (orderPlaced) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🍕</Text>
          <Text style={styles.emptyTitle}>Sikeres rendelés!</Text>
          <Text style={styles.emptySubtitle}>
            A rendelésedet rögzítettük és átadtuk az étteremnek.
          </Text>
          <TouchableOpacity style={styles.exploreBtn} onPress={handleOrderDone}>
            <Text style={styles.exploreBtnText}>Rendben</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader title="Kosár" onBack={onBack} />

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>A kosarad még üres</Text>
          <Text style={styles.emptySubtitle}>
            Nézz körül az éttermek kínálatában és válassz valami finomat!
          </Text>
          <TouchableOpacity style={styles.exploreBtn} onPress={onBrowseRestaurants || onBack}>
            <Text style={styles.exploreBtnText}>Éttermek böngészése</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={`Kosár (${cartItems.length})`}
        onBack={onBack}
        right={
          <TouchableOpacity onPress={onClearCart}>
            <Text style={styles.clearText}>Törlés</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kiválasztott ételek</Text>
          {cartItems.map((item) => (
            <View key={item.id} style={styles.cartCard}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemUnitPrice}>{roundMoney(item.price)} lej / db</Text>
              </View>

              <View style={styles.controlsRow}>
                <View style={styles.quantityContainer}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={() => handleDecrease(item)}>
                    <Text style={styles.qtyBtnText}>-</Text>
                  </TouchableOpacity>

                  <Text style={styles.qtyText}>{item.quantity}</Text>

                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => onUpdateQuantity?.(item.id, 1)}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.itemTotalPrice}>
                  {roundMoney(Number(item.price) * item.quantity)} lej
                </Text>

                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => onRemoveItem?.(item.id)}
                >
                  <Text style={styles.removeBtnText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Szállítási cím + Google Maps gomb */}
        <View style={styles.addressCard}>
          <View style={styles.addressHeaderRow}>
            <Text style={styles.addressTitle}>Szállítási cím</Text>
            {onOpenAddressPicker && (
              <TouchableOpacity style={styles.mapBtn} onPress={onOpenAddressPicker}>
                <Text style={styles.mapBtnText}>📍 Térkép</Text>
              </TouchableOpacity>
            )}
          </View>

          <TextInput
            style={styles.addressInput}
            value={addressText}
            onChangeText={(value) => {
              setAddressText(value);
              setErrorMessage('');
              onDeliveryAddressChange?.(value);
            }}
            placeholder="Utca, házszám, emelet / ajtó"
            autoCapitalize="words"
            returnKeyType="done"
          />
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Összegzés</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Ételek összesen</Text>
            <Text style={styles.summaryValue}>{itemsTotal} lej</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Szállítási díj</Text>
            <Text style={styles.summaryValue}>{deliveryFee} lej</Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Végösszeg</Text>
            <Text style={styles.totalValue}>{grandTotal} lej</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

        <TouchableOpacity
          style={[styles.checkoutBtn, loading && styles.checkoutBtnDisabled]}
          onPress={handleCheckout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.checkoutBtnText}>
              Rendelés leadása • {grandTotal} lej
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
