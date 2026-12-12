import React, { useState, useRef, useCallback } from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { fetchWithAuth } from '../../services/api';
import useFavorites from '../../hooks/useFavorites';
import usePolling from '../../hooks/usePolling';
import { styles } from './styles';
import { colors } from '../../theme';

const DEFAULT_CATEGORIES = [
  { id: 'all', name: 'Mindegyik', icon: '🍽️' },
  { id: 'Pizza', name: 'Pizza', icon: '🍕' },
  { id: 'Burgerek', name: 'Burgerek', icon: '🍔' },
  { id: 'Ázsiai', name: 'Ázsiai', icon: '🍣' },
  { id: 'Saláták', name: 'Saláták', icon: '🥗' },
  { id: 'Desszertek', name: 'Desszertek', icon: '🍰' },
];

function getCategoryIcon(category) {
  const normalized = category.toLocaleLowerCase();
  if (normalized.includes('pizza')) return '🍕';
  if (normalized.includes('burger')) return '🍔';
  if (normalized.includes('ázsiai') || normalized.includes('asian') || normalized.includes('sushi')) return '🍣';
  if (normalized.includes('saláta') || normalized.includes('salad')) return '🥗';
  if (normalized.includes('desszert') || normalized.includes('dessert')) return '🍰';
  return '🍽️';
}

export default function HomeScreen({
  onNavigateToAuth,
  onNavigateToProfile,
  onNavigateToCart,
  onNavigateToOrders,
  onSelectRestaurant,
  onOpenAddressPicker,
  deliveryAddress,
  userId = null,
  active = true,
  cartCount = 0,
}) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const hasLoadedRef = useRef(false);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { isFavorite, toggleFavorite } = useFavorites(userId);

  // Az étteremlista (és vele a Happy Hour állapota) a szerveren számolódik, ezért
  // rendszeresen újratöltjük. Háttérben futva a hibát nem mutatjuk, a régi lista marad.
  const loadRestaurants = useCallback(async (manual = false) => {
    try {
      const data = await fetchWithAuth('/restaurants');
      if (!Array.isArray(data)) {
        throw new Error('A szerver étteremlistája érvénytelen.');
      }
      setRestaurants(data);
      setLoadError('');
      hasLoadedRef.current = true;
    } catch (error) {
      console.error('Éttermek betöltési hiba:', error);
      if (manual || !hasLoadedRef.current) {
        setLoadError(error.message || 'Nem sikerült betölteni az éttermeket.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Amíg a főoldal látszik, 20 másodpercenként frissít; ha visszatérsz a főoldalra,
  // vagy az app újra előtérbe kerül, azonnal.
  usePolling(loadRestaurants, 20000, active, true);

  const onRefresh = () => {
    setRefreshing(true);
    loadRestaurants(true);
  };

  const availableCategories = restaurants
    .map((restaurant) => restaurant.category)
    .filter((category) => typeof category === 'string' && category.trim())
    .filter((category, index, list) => list.findIndex(
      (item) => item.toLocaleLowerCase() === category.toLocaleLowerCase()
    ) === index);
  const categories = availableCategories.length
    ? [
      DEFAULT_CATEGORIES[0],
      ...availableCategories.map((name) => ({
        id: name,
        name,
        icon: getCategoryIcon(name),
      })),
    ]
    : DEFAULT_CATEGORIES;

  const matchingRestaurants = restaurants.filter((r) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      String(r.category || '').toLocaleLowerCase() === selectedCategory.toLocaleLowerCase();
    const matchesSearch = String(r.name || '')
      .toLocaleLowerCase()
      .includes(searchQuery.trim().toLocaleLowerCase());
    return matchesCategory && matchesSearch;
  });

  // a kedvencnek jelölt éttermek kerülnek felülre, a sorrend egyébként változatlan
  const filteredRestaurants = [
    ...matchingRestaurants.filter((r) => isFavorite(r.id)),
    ...matchingRestaurants.filter((r) => !isFavorite(r.id)),
  ];

  const scrollRef = useRef(null);
  const restaurantsY = useRef(0);

  const scrollToRestaurants = () => {
    scrollRef.current?.scrollTo({ y: restaurantsY.current, animated: true });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topHeader}>
        <View style={styles.addressContainer}>
          <Text style={styles.addressLabel}>Kiszállítás ide:</Text>
          <TouchableOpacity style={styles.addressSelector} onPress={onOpenAddressPicker}>
            <Text style={styles.addressText} numberOfLines={1}>
              📍 {deliveryAddress || 'Válassz címet'}
            </Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.profileBtn} onPress={onNavigateToOrders}>
            <Text style={styles.profileIcon}>🧾</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.cartBtn} onPress={onNavigateToCart}>
            <Text style={styles.cartIcon}>🛒</Text>
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.profileBtn} onPress={onNavigateToProfile}>
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
      >
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Étterem keresése..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.heroBanner}>
          <View style={styles.heroContent}>
            <Text style={styles.eyebrow}>JÓ ÉTVÁGYAT! ✨</Text>
            <Text style={styles.heroTitle}>
              A kedvenc ételed,{'\n'}
              <Text style={styles.heroTitleAccent}>egyenesen hozzád.</Text>
            </Text>
            <Text style={styles.heroSubtitle}>
              Fedezd fel a környéked legjobb éttermeit, és rendelj néhány kattintással.
            </Text>

            <TouchableOpacity style={styles.heroCtaBtn} onPress={scrollToRestaurants}>
              <Text style={styles.heroCtaText}>Éttermek felfedezése →</Text>
            </TouchableOpacity>

            <View style={styles.heroTrust}>
              <Text style={styles.heroTrustItem}>★ Kiváló éttermek</Text>
              <Text style={styles.heroTrustItem}>⏱ Gyors kiszállítás</Text>
            </View>
          </View>

          <View style={styles.heroArt}>
            <View style={styles.heroCircle}>
              <Text style={styles.heroCircleEmoji}>🍕</Text>
            </View>
            <View style={[styles.floatingBadge, styles.badgeTop]}>
              <Text style={styles.floatingBadgeText}>Friss és finom!</Text>
            </View>
            <View style={[styles.floatingBadge, styles.badgeBottom]}>
              <Text style={[styles.floatingBadgeText, styles.floatingBadgeAccent]}>
                ♥ Neked készítve
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.eyebrow}>MIT KÍVÁNSZ?</Text>
          <Text style={styles.sectionTitle}>Válassz kategóriát</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        >
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={styles.categoryIcon}>{cat.icon || '🍽️'}</Text>
                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View 
          style={styles.sectionHeaderBetween}
          onLayout={(e) => {
            restaurantsY.current = e.nativeEvent.layout.y;
          }}
          >
          <View>
            <Text style={styles.eyebrow}>VÁLOGATOTT NEKED</Text>
            <Text style={styles.sectionTitle}>Népszerű éttermek</Text>
          </View>
          <Text style={styles.restaurantCount}>{filteredRestaurants.length} étterem</Text>
        </View>

        <View style={styles.restaurantsGrid}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Éttermek betöltése...</Text>
            </View>
          ) : filteredRestaurants.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              activeOpacity={0.9}
              onPress={() => onSelectRestaurant?.(item.id)}
            >
              <View style={styles.cardImageContainer}>
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} style={styles.cardImage} />
                ) : (
                  <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
                    <Text style={styles.cardImagePlaceholderIcon}>🍽️</Text>
                  </View>
                )}

                {item.happy_hour_active && item.happy_hour_percent > 0 && (
                  <View style={styles.happyBadge}>
                    <Text style={styles.happyBadgeText}>
                      Happy Hour −{item.happy_hour_percent}%
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.favoriteBtn}
                  onPress={() => toggleFavorite(item.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityLabel={
                    isFavorite(item.id) ? 'Eltávolítás a kedvencek közül' : 'Kedvencekhez adás'
                  }
                >
                  <Text style={styles.favoriteHeart}>
                    {isFavorite(item.id) ? '❤️' : '🤍'}
                  </Text>
                </TouchableOpacity>

                <View style={styles.timeBadge}>
                  <Text style={styles.timeBadgeText}>
                    ⏱ {item.delivery_time_min && item.delivery_time_max
                      ? `${item.delivery_time_min}-${item.delivery_time_max} perc`
                      : '20-30 perc'}
                  </Text>
                </View>
              </View>

              <View style={styles.cardInfo}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <View style={styles.ratingBox}>
                    <Text style={styles.ratingStar}>★</Text>
                    <Text style={styles.ratingText}>
                      {item.rating > 0 ? item.rating : 'Új'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.cardCategory}>{item.category || 'Egyéb'}</Text>
                <Text style={styles.cardDelivery}>
                  Szállítás: {item.delivery_fee ? `${item.delivery_fee} lej` : 'Ingyenes'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {!loading && loadError ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>{loadError}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => {
                setLoadError('');
                setLoading(true);
                loadRestaurants(true);
              }}
            >
              <Text style={styles.retryButtonText}>Újrapróbálás</Text>
            </TouchableOpacity>
          </View>
        ) : !loading && filteredRestaurants.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {restaurants.length ? 'Nincs találat a keresésre.' : 'Jelenleg nincs elérhető étterem.'}
            </Text>
          </View>
        ) : null}

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>🍕 foodapp</Text>
          <Text style={styles.footerCopyright}>© 2026 FoodApp</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
