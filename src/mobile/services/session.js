import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from './config';

const KEYS = { token: 'userToken', refreshToken: 'refreshToken', user: 'userData' };

let onSessionExpired = null;
let expired = false;
let refreshInFlight = null;

export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

export const getToken = () => AsyncStorage.getItem(KEYS.token);

export const saveSession = async ({ token, refreshToken, user }) => {
  expired = false;
  await AsyncStorage.multiSet([
    [KEYS.token, token],
    [KEYS.user, JSON.stringify(user)],
  ]);
  if (refreshToken) await AsyncStorage.setItem(KEYS.refreshToken, refreshToken);
  else await AsyncStorage.removeItem(KEYS.refreshToken);
};

export const clearSession = () => AsyncStorage.multiRemove(Object.values(KEYS));

// törli a munkamenetet, és egyszer értesíti az appot
export const expireSession = async () => {
  await clearSession();
  if (expired) return;
  expired = true;
  onSessionExpired?.();
};

const requestNewToken = async () => {
  const refreshToken = await AsyncStorage.getItem(KEYS.refreshToken);
  if (!refreshToken) return null;

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (response.status >= 500) throw new Error('A szerver nem érhető el.');
  if (!response.ok) return null;

  const data = await response.json().catch(() => null);
  if (!data?.token) return null;

  await AsyncStorage.setItem(KEYS.token, data.token);
  if (data.refreshToken) await AsyncStorage.setItem(KEYS.refreshToken, data.refreshToken);
  return data.token;
};

// egyszerre több kérés is lejárt tokent kaphat, de csak egy megújítás fut
export const refreshSession = () => {
  if (!refreshInFlight) {
    refreshInFlight = requestNewToken().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
};