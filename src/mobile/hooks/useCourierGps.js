import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { fetchWithAuth } from '../services/api';
import usePolling from './usePolling';

// Amíg a futárnak van aktív kiszállítása, 10 másodpercenként elküldi a GPS-helyzetét.
// Csak előtérben működik (háttérben az app nem kap helyadatot).
export default function useCourierGps(activeDeliveries) {
  const [gpsPermission, setGpsPermission] = useState(null);

  const activeIdsKey = activeDeliveries.map((o) => o.id).join(',');
  const hasActiveDelivery = activeIdsKey !== '';

  // engedélyt az első aktív kiszállításnál kérünk
  useEffect(() => {
    if (!hasActiveDelivery || gpsPermission !== null) return undefined;

    let cancelled = false;
    Location.requestForegroundPermissionsAsync()
      .then(({ status }) => {
        if (!cancelled) setGpsPermission(status === 'granted');
      })
      .catch(() => {
        if (!cancelled) setGpsPermission(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasActiveDelivery, gpsPermission]);

  const sharingGps = hasActiveDelivery && gpsPermission === true;

  const pushLocation = async () => {
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    await Promise.all(
      activeDeliveries.map((order) =>
        fetchWithAuth(`/orders/${order.id}/location`, {
          method: 'PUT',
          body: JSON.stringify({
            courier_latitude: coords.latitude,
            courier_longitude: coords.longitude,
          }),
        }).catch((error) => console.log('GPS küldési hiba:', error))
      )
    );
  };

  usePolling(pushLocation, 10000, sharingGps, true);

  return {
    sharingGps,
    gpsDenied: hasActiveDelivery && gpsPermission === false,
  };
}