import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchWithAuth } from '../../services/api';
import ScreenHeader from '../../components/ui/ScreenHeader';
import { styles } from './styles';
import { colors } from '../../theme';

export default function ProfileScreen({
  onBack,
  onNavigateToAuth,
  onNavigateToOrders,
  onNavigateToCart,
  onSaveAddress,
  onLogout,
}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState('');
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const storedUserStr = await AsyncStorage.getItem('userData');
      const storedAddress = await AsyncStorage.getItem('deliveryAddress');

      if (storedAddress) {
        setAddress(storedAddress);
      }

      if (storedUserStr) {
        setUser(JSON.parse(storedUserStr));
      }

      if (token) {
        const freshUser = await fetchWithAuth('/auth/me');
        if (freshUser && (freshUser.email || freshUser.fullName || freshUser.name)) {
          const userObj = freshUser.user || freshUser;
          setUser(userObj);
          await AsyncStorage.setItem('userData', JSON.stringify(userObj));
        }
      } else if (!storedUserStr) {
        setUser(null);
      }
    } catch (error) {
      console.error('Profil betöltési hiba:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAddress = async () => {
    try {
      await onSaveAddress(address.trim());
      setIsEditingAddress(false);
      if (Platform.OS !== 'web') {
        Alert.alert('Mentve', 'A szállítási címedet elmentettük.');
      }
    } catch (error) {
      console.error('Cím mentési hiba:', error);
    }
  };

  const handleLogoutPress = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Biztosan ki szeretnél jelentkezni?')) {
        onLogout();
      }
      return;
    }

    Alert.alert(
      'Kijelentkezés',
      'Biztosan ki szeretnél jelentkezni a fiókodból?',
      [
        { text: 'Mégse', style: 'cancel' },
        { text: 'Kijelentkezés', style: 'destructive', onPress: onLogout },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const getInitials = (name, email) => {
    if (typeof name === 'string' && name.trim().length > 0) {
      return name
        .trim()
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (email) return email[0].toUpperCase();
    return '👤';
  };

  const userName = user?.fullName || user?.name;
  const isCourier = typeof user?.role === 'string' && user.role.toUpperCase() === 'COURIER';

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="Profilom" onBack={onBack} />

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
        {!user ? (
          <View style={styles.guestCard}>
            <View style={styles.guestAvatar}>
              <Text style={styles.guestAvatarIcon}>👤</Text>
            </View>
            <Text style={styles.guestTitle}>Még nem jelentkeztél be</Text>
            <Text style={styles.guestSubtitle}>
              Jelentkezz be vagy hozz létre egy fiókot a rendeléseid követéséhez és a gyorsabb vásárláshoz!
            </Text>
            <TouchableOpacity style={styles.loginBtn} onPress={onNavigateToAuth}>
              <Text style={styles.loginBtnText}>Bejelentkezés / Regisztráció</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.profileCard}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {getInitials(userName, user.email)}
                </Text>
              </View>

              <Text style={styles.userName}>{userName || 'Felhasználó'}</Text>
              <Text style={styles.userEmail}>{user.email || ''}</Text>

              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>
                  {isCourier ? '🛵 Futár fiók' : '🍕 Vásárlói fiók'}
                </Text>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>📍 Szállítási cím</Text>
                <TouchableOpacity onPress={() => setIsEditingAddress(!isEditingAddress)}>
                  <Text style={styles.editLink}>
                    {isEditingAddress ? 'Mégse' : 'Módosítás'}
                  </Text>
                </TouchableOpacity>
              </View>

              {isEditingAddress ? (
                <View style={styles.addressEditBox}>
                  <TextInput
                    style={styles.addressInput}
                    placeholder="Pl. Fő utca 12., 2. emelet"
                    value={address}
                    onChangeText={setAddress}
                  />
                  <TouchableOpacity style={styles.saveAddressBtn} onPress={handleSaveAddress}>
                    <Text style={styles.saveAddressText}>Cím mentése</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <Text style={styles.addressDisplay}>
                  {address ? address : 'Még nincs megadva szállítási cím.'}
                </Text>
              )}
            </View>

            <View style={styles.menuCard}>
              <TouchableOpacity style={styles.menuItem} onPress={onNavigateToOrders}>
                <View style={styles.menuItemLeft}>
                  <Text style={styles.menuIcon}>🧾</Text>
                  <Text style={styles.menuItemText}>Rendeléseim és követés</Text>
                </View>
                <Text style={styles.menuArrow}>→</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity style={styles.menuItem} onPress={onNavigateToCart}>
                <View style={styles.menuItemLeft}>
                  <Text style={styles.menuIcon}>🛒</Text>
                  <Text style={styles.menuItemText}>Kosár megtekintése</Text>
                </View>
                <Text style={styles.menuArrow}>→</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogoutPress}>
              <Text style={styles.logoutBtnText}>Kijelentkezés</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
