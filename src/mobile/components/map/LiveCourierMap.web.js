import React from 'react';
import { View, StyleSheet } from 'react-native';

const DEFAULT_POINT = { latitude: 46.5425, longitude: 24.5575 };

// ~10 méteres pontosságra kerekítünk, így az iframe csak tényleges mozgásnál töltődik újra
const toPoint = (c) => `${c.latitude.toFixed(4)},${c.longitude.toFixed(4)}`;

export default function LiveCourierMap({ courierCoords, destinationCoords }) {
  let src;

  if (courierCoords && destinationCoords) {
    // útvonal a futár és a cím között, mindkét ponttal
    src = `https://maps.google.com/maps?saddr=${toPoint(courierCoords)}&daddr=${toPoint(destinationCoords)}&output=embed`;
  } else {
    const target = courierCoords || destinationCoords || DEFAULT_POINT;
    src = `https://maps.google.com/maps?q=${toPoint(target)}&z=15&output=embed`;
  }

  return (
    <View style={styles.wrapper}>
      <iframe
        title="Futár élő pozíciója"
        src={src}
        style={{ width: '100%', height: '100%', border: 0 }}
        loading="lazy"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    height: '100%',
  },
});