import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchBookings, cancelBooking } from '../services/api';

export default function BookingsScreen() {
  const [bookings, setBookings] = useState([]);
  const { token } = useUser();

  useEffect(() => {
    if (token) {
      fetchBookings(token).then((response) => setBookings(response.data)).catch(() => setBookings([]));
    }
  }, [token]);

  const handleCancel = async (bookingId) => {
    try {
      await cancelBooking(token, bookingId);
      setBookings((current) => current.filter((item) => item.id !== bookingId));
      Alert.alert('Réservation annulée', 'Votre rendez-vous a bien été annulé.');
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d’annuler la réservation.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Réservations</Text>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.provider}</Text>
            <Text style={styles.cardDate}>{new Date(item.date).toLocaleString()}</Text>
            <Text style={styles.cardStatus}>{item.status}</Text>
            {item.status !== 'Annulé' && (
              <TouchableOpacity style={styles.cancelButton} onPress={() => handleCancel(item.id)}>
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucune réservation pour le moment.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', marginBottom: 16, color: '#111' },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 24, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 6, color: '#111' },
  cardSubtitle: { color: '#6b7280', marginBottom: 6 },
  cardDate: { color: '#374151', marginBottom: 6 },
  cardStatus: { color: '#e96f40', fontWeight: '700', marginBottom: 12 },
  cancelButton: { alignSelf: 'flex-start', borderWidth: 1, borderColor: '#e96f40', borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14 },
  cancelText: { color: '#e96f40', fontWeight: '700' },
  empty: { marginTop: 24, textAlign: 'center', color: '#6b7280' },
});
