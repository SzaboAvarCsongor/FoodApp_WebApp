import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Felhasználónként külön tárolt kedvenc éttermek (azonosítók listája az eszközön).
// Vendégként (nincs belépve) a 'guest' kulcs alatt tároljuk.
const storageKey = (userId) => `favoriteRestaurants:${userId ?? 'guest'}`;

export default function useFavorites(userId) {
  const [favoriteIds, setFavoriteIds] = useState([]);
  const idsRef = useRef([]);
  const loadedRef = useRef(false);

  // belépéskor, kilépéskor és induláskor betöltjük az adott felhasználó listáját
  useEffect(() => {
    let active = true;
    loadedRef.current = false;
    idsRef.current = [];
    setFavoriteIds([]);

    AsyncStorage.getItem(storageKey(userId))
      .then((raw) => {
        if (!active) return;
        const parsed = raw ? JSON.parse(raw) : [];
        const ids = Array.isArray(parsed) ? parsed.map(String) : [];
        idsRef.current = ids;
        setFavoriteIds(ids);
      })
      .catch((error) => console.log('Kedvencek betöltési hiba:', error))
      .finally(() => {
        if (active) loadedRef.current = true;
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const toggleFavorite = useCallback(
    (restaurantId) => {
      // amíg a mentett lista nem töltődött be, nem írjuk felül
      if (!loadedRef.current) return;

      const id = String(restaurantId);
      const current = idsRef.current;
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];

      idsRef.current = next;
      setFavoriteIds(next);
      AsyncStorage.setItem(storageKey(userId), JSON.stringify(next)).catch((error) =>
        console.log('Kedvencek mentési hiba:', error)
      );
    },
    [userId]
  );

  const isFavorite = useCallback(
    (restaurantId) => favoriteIds.includes(String(restaurantId)),
    [favoriteIds]
  );

  return { isFavorite, toggleFavorite };
}
