import React, { useState } from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { API_BASE_URL } from '../../services/api';
import { saveSession } from "../../services/session";
import { styles } from './styles';

export default function AuthScreen({ onNavigateToHome }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('customer');
  const [vehicleType, setVehicleType] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const showError = (text) => setMessage({ type: 'error', text });

  const switchMode = (login) => {
    setIsLogin(login);
    setMessage(null);
  };

  const handleSubmit = async () => {
    if (loading) return;

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      showError('Kérjük töltsd ki az e-mail és jelszó mezőket!');
      return;
    }

    if (!isLogin && !fullName.trim()) {
      showError('Kérjük add meg a teljes neved!');
      return;
    }

    if (!isLogin && password.length < 6) {
      showError('A jelszónak legalább 6 karakter hosszúnak kell lennie!');
      return;
    }

    if (!isLogin && role === 'courier' && !vehicleType.trim()) {
      showError('Kérjük add meg a jármű típusát!');
      return;
    }

    if (!isLogin && role === 'courier' && vehicleType.trim().length > 100) {
      showError('A jármű típusa legfeljebb 100 karakter lehet!');
      return;
    }

    if (!isLogin && role === 'courier' && licensePlate.trim().length > 50) {
      showError('A rendszám legfeljebb 50 karakter lehet!');
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      if (isLogin) {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, password }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          showError(data.error || data.message || 'Sikertelen bejelentkezés!');
        } else if (!data.token || !data.user) {
          showError('A szerver válasza hiányos: nem érkezett felhasználói munkamenet.');
        } else {
          await saveSession({ token: data.token, refreshToken: data.refreshToken, user: data.user });
          onNavigateToHome?.(data.user);
        }
      } else {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: cleanEmail,
            password,
            accountType: role.toUpperCase(),
            ...(role === 'courier'
              ? { vehicleType: vehicleType.trim(), licensePlate: licensePlate.trim() }
              : {}),
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          setIsLogin(true);
          setPassword('');
          setMessage({
            type: 'success',
            text: 'Fiókod elkészült. Most már bejelentkezhetsz!',
          });
        } else {
          showError(data.error || data.message || 'Sikertelen regisztráció!');
        }
      }
    } catch (error) {
      console.error('Auth hiba:', error);
      showError('Nem sikerült csatlakozni a szerverhez!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>FoodApp 🍕</Text>
            <Text style={styles.subtitle}>
              {isLogin ? 'Jelentkezz be a folytatáshoz' : 'Hozz létre egy új fiókot'}
            </Text>
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, isLogin && styles.activeTab]}
              onPress={() => switchMode(true)}
            >
              <Text style={[styles.tabText, isLogin && styles.activeTabText]}>
                Bejelentkezés
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, !isLogin && styles.activeTab]}
              onPress={() => switchMode(false)}
            >
              <Text style={[styles.tabText, !isLogin && styles.activeTabText]}>
                Regisztráció
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            {!isLogin && (
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Teljes név</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Gipsz Jakab"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
            )}

            <View style={styles.inputContainer}>
              <Text style={styles.label}>E-mail cím</Text>
              <TextInput
                style={styles.input}
                placeholder="pelda@email.hu"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Jelszó</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                secureTextEntry
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {!isLogin && (
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Fiók típusa</Text>
                <View style={styles.roleContainer}>
                  <TouchableOpacity
                    style={[styles.roleBtn, role === 'customer' && styles.roleBtnActive]}
                    onPress={() => setRole('customer')}
                  >
                    <Text style={[styles.roleText, role === 'customer' && styles.roleTextActive]}>
                      Vásárló
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.roleBtn, role === 'courier' && styles.roleBtnActive]}
                    onPress={() => setRole('courier')}
                  >
                    <Text style={[styles.roleText, role === 'courier' && styles.roleTextActive]}>
                      Futár
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {!isLogin && role === 'courier' && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Jármű típusa</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Robogó"
                    value={vehicleType}
                    onChangeText={setVehicleType}
                    maxLength={100}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Rendszám (nem kötelező)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="ABC-123"
                    value={licensePlate}
                    onChangeText={setLicensePlate}
                    autoCapitalize="characters"
                    maxLength={50}
                  />
                </View>
              </>
            )}

            {message ? (
              <Text
                style={[
                  styles.message,
                  message.type === 'success' ? styles.messageSuccess : styles.messageError,
                ]}
              >
                {message.text}
              </Text>
            ) : null}

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isLogin ? 'Bejelentkezés' : 'Regisztráció'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

