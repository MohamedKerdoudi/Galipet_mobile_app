import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchAvailabilities, createAvailability, fetchBookings } from '../services/api';

export default function ScheduleScreen() {
  const [availabilities, setAvailabilities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [startTime, setStartTime] = useState('2026-05-01 10:00');
  const [endTime, setEndTime] = useState('2026-05-01 12:00');
  const { token, user } = useUser();

  useEffect(() => {
    if (!token || user?.role !== 'professional') return;
    fetchAvailabilities(token).then((response) => setAvailabilities(response.data)).catch(() => setAvailabilities([]));
    fetchBookings(token).then((response) => setBookings(response.data)).catch(() => setBookings([]));
  }, [token, user]);

  const handleAddSlot = async () => {
    if (!startTime || !endTime) {
      return Alert.alert('Erreur', 'Remplissez les horaires.');
    }
    try {
      const response = await createAvailability(token, { startTime, endTime });
      setAvailabilities((current) => [response.data, ...current]);
      setStartTime('');
      setEndTime('');
      Alert.alert('Créneau ajouté', 'Votre disponibilité a été enregistrée.');
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d’ajouter le créneau.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Calendrier professionnel</Text>
      <Text style={styles.subtitle}>Gérez vos créneaux et visualisez les réservations.</Text>
      <View style={styles.form}>
        <Text style={styles.label}>Créer une disponibilité</Text>
        <TextInput style={styles.input} placeholder="Début (YYYY-MM-DD HH:mm)" value={startTime} onChangeText={setStartTime} />
        <TextInput style={styles.input} placeholder="Fin (YYYY-MM-DD HH:mm)" value={endTime} onChangeText={setEndTime} />
        <TouchableOpacity style={styles.button} onPress={handleAddSlot}>
          <Text style={styles.buttonText}>Ajouter le créneau</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.sectionTitle}>Créneaux disponibles</Text>
      <FlatList
        data={availabilities}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text>{new Date(item.start_time).toLocaleString()} → {new Date(item.end_time).toLocaleString()}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucun créneau pour le moment.</Text>}
      />
      <Text style={styles.sectionTitle}>Réservations liées</Text>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}> 
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.provider}</Text>
            <Text>{new Date(item.date).toLocaleString()}</Text>
            <Text style={styles.cardStatus}>{item.status}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucune réservation professionnelle.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', color: '#111', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#6b7280', marginBottom: 20 },
  form: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  label: { color: '#6b7280', marginBottom: 8 },
  input: { backgroundColor: '#f8fafc', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 12 },
  button: { backgroundColor: '#111827', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  sectionTitle: { fontSize: 20, fontWeight: '700', marginBottom: 12, color: '#111' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 6, color: '#111' },
  cardSubtitle: { color: '#6b7280', marginBottom: 8 },
  cardStatus: { color: '#e96f40', marginTop: 8, fontWeight: '700' },
  empty: { marginTop: 16, textAlign: 'center', color: '#6b7280' },
});