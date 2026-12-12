import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { fetchWithAuth } from '../services/api';
import { colors, radius } from '../theme';

// Értékelő űrlap egy kiszállított rendeléshez (a web ReviewForm párja).
// Teljes szélességű blokk: a szülő kártya adja a külső margót.
export default function ReviewCard({ orderId, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async () => {
    if (submitting) return;

    if (rating < 1) {
      setErrorMessage('Válassz 1 és 5 csillag között.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      await fetchWithAuth('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          order_id: orderId,
          rating,
          comment: comment.trim() || null,
        }),
      });
      onSubmitted?.(orderId);
    } catch (error) {
      if (String(error?.message || '').includes('már értékelted')) {
        onSubmitted?.(orderId);
      } else {
        console.error('Értékelés küldési hiba:', error);
        setErrorMessage('Nem sikerült elküldeni az értékelést. Próbáld újra.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Hogy ízlett?</Text>

      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            onPress={() => {
              setRating(star);
              setErrorMessage('');
            }}
          >
            <Text style={styles.star}>{star <= rating ? '★' : '☆'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        value={comment}
        onChangeText={setComment}
        placeholder="Megjegyzés (nem kötelező)"
        placeholderTextColor={colors.muted}
        maxLength={250}
        returnKeyType="done"
      />

      {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

      <TouchableOpacity
        style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color={colors.white} size="small" />
        ) : (
          <Text style={styles.submitBtnText}>Értékelés küldése</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.primarySoft,
    borderRadius: 16,
    padding: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  star: {
    fontSize: 32,
    lineHeight: 36,
    color: colors.star,
  },
  input: {
    height: 46,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.text,
    marginBottom: 12,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginBottom: 10,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    height: 46,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
