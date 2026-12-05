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
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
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
        placeholderTextColor="#999999"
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
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.submitBtnText}>Értékelés küldése</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF2EB',
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  star: {
    fontSize: 30,
    color: '#FFB800',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFEBE4',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1A1A1A',
    marginBottom: 12,
  },
  errorText: {
    color: '#C62828',
    fontSize: 12,
    marginBottom: 10,
  },
  submitBtn: {
    backgroundColor: '#FF5722',
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});