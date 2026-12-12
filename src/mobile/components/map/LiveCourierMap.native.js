import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { colors } from '../../theme';

const DEFAULT_REGION = {
  latitude: 46.5425,
  longitude: 24.5575,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function LiveCourierMap({ courierCoords, destinationCoords }) {
  const mapRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  const courierLat = courierCoords?.latitude;
  const courierLng = courierCoords?.longitude;
  const destLat = destinationCoords?.latitude;
  const destLng = destinationCoords?.longitude;

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;

    const points = [];
    if (courierLat != null && courierLng != null) {
      points.push({ latitude: courierLat, longitude: courierLng });
    }
    if (destLat != null && destLng != null) {
      points.push({ latitude: destLat, longitude: destLng });
    }

    if (points.length === 1) {
      mapRef.current.animateToRegion(
        { ...points[0], latitudeDelta: 0.012, longitudeDelta: 0.012 },
        400
      );
    } else if (points.length === 2) {
      mapRef.current.fitToCoordinates(points, {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true,
      });
    }
  }, [mapReady, courierLat, courierLng, destLat, destLng]);

  const first = courierCoords || destinationCoords;
  const initialRegion = first
    ? { ...first, latitudeDelta: 0.02, longitudeDelta: 0.02 }
    : DEFAULT_REGION;

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      initialRegion={initialRegion}
      onMapReady={() => setMapReady(true)}
      scrollEnabled={false}
      zoomEnabled={false}
      rotateEnabled={false}
      pitchEnabled={false}
      toolbarEnabled={false}
    >
      {courierCoords && (
        <Marker coordinate={courierCoords} anchor={{ x: 0.5, y: 0.5 }} title="Futár">
          <View style={styles.markerBubble}>
            <Text style={styles.markerEmoji}>🛵</Text>
          </View>
        </Marker>
      )}
      {destinationCoords && (
        <Marker coordinate={destinationCoords} anchor={{ x: 0.5, y: 0.5 }} title="Kiszállítási cím">
          <View style={styles.markerBubble}>
            <Text style={styles.markerEmoji}>🏠</Text>
          </View>
        </Marker>
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    height: '100%',
  },
  markerBubble: {
    padding: 4,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  markerEmoji: {
    fontSize: 20,
  },
});
