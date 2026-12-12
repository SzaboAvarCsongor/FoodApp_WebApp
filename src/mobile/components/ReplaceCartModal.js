import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import { colors } from '../theme';

// "Új kosár indítása?" megerősítés, ha másik étterem ételét tennék a kosárba
export default function ReplaceCartModal({ visible, restaurantName, onCancel, onConfirm }) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Új kosár indítása?</Text>
          <Text style={styles.text}>
            A kosarad egy másik étterem ételeit tartalmazza
            {restaurantName ? ` (${restaurantName})` : ''}. Egy rendelésben csak egy étteremből
            rendelhetsz. Kiüríted a kosarat, és hozzáadod ezt a tételt?
          </Text>
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={onCancel}>
              <Text style={styles.secondaryText}>Mégse</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryBtn} onPress={onConfirm}>
              <Text style={styles.primaryText}>Kosár ürítése</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    color: colors.textSoft,
    lineHeight: 20,
    marginBottom: 20,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  secondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.border,
  },
  secondaryText: {
    color: colors.textSoft,
    fontWeight: '600',
  },
  primaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
