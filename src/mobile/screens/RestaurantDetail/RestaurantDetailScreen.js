import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { fetchWithAuth } from '../../services/api';
import { styles } from './styles';
import { colors } from '../../theme';

export default function RestaurantDetailScreen({
  restaurantId,
  cartCount = 0,
  cartItems = [],
  cartRestaurantId = null,
  onBack,
  onNavigateToCart,
  onAddToCart,
  onUpdateQuantity,
}) {
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError('');
      setRestaurant(null);
      setMenuItems([]);

      const [restResult, menuResult] = await Promise.allSettled([
        fetchWithAuth(`/restaurants/${restaurantId}`),
        fetchWithAuth(`/restaurants/${restaurantId}/menu`),
      ]);

      if (!active) return;

      if (restResult.status === 'fulfilled') {
        setRestaurant(restResult.value);
      } else {
        console.error('Étterem betöltési hiba:', restResult.reason);
      }

      if (menuResult.status === 'fulfilled' && Array.isArray(menuResult.value)) {
        setMenuItems(menuResult.value);
      } else {
        console.error('Menü betöltési hiba:', menuResult.reason);
      }

      if (
        restResult.status === 'rejected' ||
        menuResult.status === 'rejected' ||
        !Array.isArray(menuResult.value)
      ) {
        setLoadError('Nem sikerült betölteni az étterem adatait.');
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, [restaurantId]);

  const handleAdd = (item) => {
    onAddToCart?.(item, {
      id: restaurantId,
      name: restaurant?.name,
      delivery_fee: restaurant?.delivery_fee,
    });
  };

  // csak az ehhez az étteremhez tartozó kosártételeket vesszük figyelembe
  const cartHere =
    cartRestaurantId != null && String(cartRestaurantId) === String(restaurantId) ? cartItems : [];

  const quantityOf = (itemId) => cartHere.find((entry) => entry.id === itemId)?.quantity ?? 0;

  const totals = cartHere.reduce(
    (sum, entry) => ({
      items: sum.items + entry.quantity,
      price: sum.price + Number(entry.price || 0) * entry.quantity,
      calories: sum.calories + Number(entry.calories || 0) * entry.quantity,
      protein: sum.protein + Number(entry.protein || 0) * entry.quantity,
      carbs: sum.carbs + Number(entry.carbs || 0) * entry.quantity,
      fat: sum.fat + Number(entry.fat || 0) * entry.quantity,
    }),
    { items: 0, price: 0, calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const groupedMenu = menuItems.reduce((acc, item) => {
    const cat = item.category || 'Egyéb';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const deliveryTime =
    restaurant?.delivery_time_min && restaurant?.delivery_time_max
      ? `${restaurant.delivery_time_min}-${restaurant.delivery_time_max} perc`
      : '20-30 perc';

  const deliveryFee = restaurant?.delivery_fee ? `${restaurant.delivery_fee} lej` : 'Ingyenes';

  const categoryNames = Object.keys(groupedMenu);

  const happyStart = restaurant?.happy_hour_start?.slice(0, 5);
  const happyEnd = restaurant?.happy_hour_end?.slice(0, 5);
  const happyOn = Boolean(restaurant?.happy_hour_active);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>← Vissza</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cartBtn} onPress={onNavigateToCart}>
            <Text style={styles.cartIcon}>🛒</Text>
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.imageContainer}>
          {restaurant?.image_url ? (
            <Image source={{ uri: restaurant.image_url }} style={styles.heroImage} />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder]}>
              <Text style={styles.heroPlaceholderIcon}>🍽️</Text>
            </View>
          )}
        </View>

        <View style={styles.detailsHeader}>
          <Text style={styles.categoryBadge}>{restaurant?.category || 'ÉTTEREM'}</Text>
          <Text style={styles.restaurantTitle}>{restaurant?.name}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statChip}>
              <Text style={styles.starIcon}>★</Text>
              <Text style={styles.statText}>
                {restaurant?.rating > 0 ? restaurant.rating : 'Új'}
              </Text>
            </View>

            <View style={styles.statChip}>
              <Text style={styles.statIcon}>⏱</Text>
              <Text style={styles.statText}>{deliveryTime}</Text>
            </View>

            <View style={styles.statChip}>
              <Text style={styles.statText}>Szállítás: {deliveryFee}</Text>
            </View>
          </View>

          {loadError ? <Text style={styles.errorText}>{loadError}</Text> : null}

          {restaurant?.happy_hour_percent > 0 ? (
            <View style={[styles.happyBanner, happyOn && styles.happyBannerOn]}>
              <Text style={[styles.happyBannerText, happyOn && styles.happyBannerTextOn]}>
                {happyOn
                  ? `Most Happy Hour van: −${restaurant.happy_hour_percent}% minden ételre ${happyEnd}-ig!`
                  : `Happy Hour minden nap ${happyStart}–${happyEnd} között: −${restaurant.happy_hour_percent}%`}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.menuContainer}>
          {categoryNames.length === 0 && !loadError ? (
            <Text style={styles.emptyText}>Nincs elérhető menü.</Text>
          ) : null}

          {categoryNames.map((categoryName) => (
            <View key={categoryName} style={styles.section}>
              <Text style={styles.sectionTitle}>{categoryName}</Text>

              {groupedMenu[categoryName].map((item) => (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemHeaderRow}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <View style={styles.priceBox}>
                      {item.original_price != null && (
                        <Text style={styles.oldPrice}>{item.original_price} lej</Text>
                      )}
                      <Text style={styles.itemPrice}>{item.price} lej</Text>
                    </View>
                  </View>

                  <Text style={styles.itemDescription}>{item.description}</Text>

                  <View style={styles.itemFooterRow}>
                    <View style={styles.macroBadges}>
                      {item.calories != null && (
                        <View style={styles.macroBadge}>
                          <Text style={styles.macroText}>{item.calories} kcal</Text>
                        </View>
                      )}
                      {item.protein != null && (
                        <View style={styles.macroBadge}>
                          <Text style={styles.macroText}>F {item.protein} g</Text>
                        </View>
                      )}
                      {item.carbs != null && (
                        <View style={styles.macroBadge}>
                          <Text style={styles.macroText}>Sz {item.carbs} g</Text>
                        </View>
                      )}
                      {item.fat != null && (
                        <View style={styles.macroBadge}>
                          <Text style={styles.macroText}>Zs {item.fat} g</Text>
                        </View>
                      )}
                    </View>

                    {quantityOf(item.id) === 0 ? (
                      <TouchableOpacity
                        style={styles.addToCartBtn}
                        onPress={() => handleAdd(item)}
                      >
                        <Text style={styles.addToCartText}>+ Kosárba</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.qtyControl}>
                        <TouchableOpacity
                          style={styles.qtyBtn}
                          onPress={() => onUpdateQuantity?.(item.id, -1)}
                        >
                          <Text style={styles.qtyBtnText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{quantityOf(item.id)}</Text>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => handleAdd(item)}>
                          <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      {totals.items > 0 && (
        <TouchableOpacity
          style={styles.cartSummary}
          onPress={onNavigateToCart}
          activeOpacity={0.9}
        >
          <View style={styles.cartSummaryInfo}>
            <Text style={styles.cartSummaryTitle}>
              {totals.items} tétel · {totals.price} lej
            </Text>
            <Text style={styles.cartSummarySub}>
              {totals.calories} kcal · F {totals.protein} g · Sz {totals.carbs} g · Zs {totals.fat} g
            </Text>
          </View>
          <Text style={styles.cartSummaryAction}>Kosár →</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}
