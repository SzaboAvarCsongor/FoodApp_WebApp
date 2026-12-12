import { API_BASE_URL } from './config';
import { getToken, refreshSession, expireSession } from './session';

export { API_BASE_URL };

const send = async (endpoint, options, token) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error('A szerver érvénytelen választ küldött.');
  }
  return { response, data };
};

export const fetchWithAuth = async (endpoint, options = {}) => {
  const token = await getToken();
  let result = await send(endpoint, options, token);

  if (result.response.status === 401 && token) {
    // ha közben egy másik kérés már megújította a tokent, azt használjuk
    const current = await getToken();
    const freshToken = current && current !== token ? current : await refreshSession();

    if (freshToken) result = await send(endpoint, options, freshToken);

    if (!freshToken || result.response.status === 401) {
      await expireSession();
      const error = new Error('A munkamenet lejárt, jelentkezz be újra.');
      error.sessionExpired = true;
      throw error;
    }
  }

  if (!result.response.ok) {
    throw new Error(result.data?.error || result.data?.message || 'Hiba történt a kérés során.');
  }
  return result.data;
};
