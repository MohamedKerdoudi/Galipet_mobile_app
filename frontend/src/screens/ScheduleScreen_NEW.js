import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, ScrollView } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchAvailabilities, createAvailability, fetchBookings, acceptBooking, declineBooking } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function ScheduleScreen({ navigation }) {
  const [availabilities, setAvailabilities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [expandedSlot, setExpandedSlot] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { token, user } = useUser();
  const refreshIntervalRef = useRef(null);

  const loadData = async () => {
    if (!token || user?.role !== 'professional') return;
    try {
      const [availRes, bookRes] = await Promise.all([
        fetchAvailabilities(token),
        fetchBookings(token)
      ]);
      setAvailabilities(availRes.data || []);
      setBookings(bookRes.data || []);
    } catch (err) {
      console.error('Error loading schedule data:', err);
    }
  };

  useEffect(() => {
    if (!token || user?.role !== 'professional') return;
    setIsLoading(true);
    loadData().finally(() => setIsLoading(false));

    // Auto-refresh every 5 seconds
    refreshIntervalRef.current = setInterval(() => {
      loadData();
    }, 5000);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [token, user]);

  const handleAddSlot = async () => {
    if (!startDate || !startTime || !endTime) {
      return Alert.alert('Erreur', 'Remplissez la date et les horaires.');
    }
    try {
      const startDateTime = `${startDate}T${startTime}:00`;
      const endDateTime = `${startDate}T${endTime}:00`;
      const response = await createAvailability(token, { startTime: startDateTime, endTime: endDateTime });
      setAvailabilities((current) => [response.data, ...current]);
      setStartDate('');
      setStartTime('');
      setEndTime('');
      Alert.alert('Créneau ajouté', 'Votre disponibilité a été enregistrée.');
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d\'ajouter le créneau.');
    }
  };

  // Show pending and declined bookings for professional to accept/decline
  const pendingBookings = bookings.filter((b) => b.status === 'En attente' || b.status === 'Pending' || b.status === 'Refusé');
  const confirmedBookings = bookings.filter((b) => b.status === 'Confirmé');

  const handleAccept = async (bookingId) => {
    try {
      setIsLoading(true);
      const response = await acceptBooking(token, bookingId);
      setBookings((current) => current.map((b) => (b.id === bookingId ? { ...b, status: response.data.status } : b)));
      Alert.alert('Succès', 'Réservation acceptée!');
      await loadData();
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d\'accepter ce rendez-vous.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDecline = async (bookingId) => {
    try {
      setIsLoading(true);
      const response = await declineBooking(token, bookingId);
      setBookings((current) => current.map((b) => (b.id === bookingId ? { ...b, status: response.data.status } : b)));
      Alert.alert('Succès', 'Réservation refusée.');
      await loadData();
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de refuser ce rendez-vous.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Calendrier professionnel"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.content}>
        {user?.role === 'professional' ? (
          <>
            {/* Add Availability Form */}
            <View style={styles.form}>
              <Text style={styles.formTitle}>Créer une disponibilité</Text>
              <TextInput
                style={styles.input}
                placeholder="Date (YYYY-MM-DD)"
                value={startDate}
                onChangeText={setStartDate}
              />
              <View style={styles.timeRow}>
                <TextInput
                  style={[styles.input, styles.timeInput]}
                  placeholder="Début (HH:MM)"
                  value={startTime}
                  onChangeText={setStartTime}
                />
                <TextInput
                  style={[styles.input, styles.timeInput]}
                  placeholder="Fin (HH:MM)"
                  value={endTime}
                  onChangeText={setEndTime}
                />
              </View>
              <TouchableOpacity style={styles.button} onPress={handleAddSlot}>
                <Text style={styles.buttonText}>+ Ajouter le créneau</Text>
              </TouchableOpacity>
            </View>

            {/* Available Slots */}
            <Text style={styles.sectionTitle}>Créneaux disponibles</Text>
            {availabilities.length > 0 ? (
              <FlatList
                scrollEnabled={false}
                data={availabilities}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.slotCard}
                    onPress={() => setExpandedSlot(expandedSlot === item.id ? null : item.id)}
                  >
                    <View style={styles.slotHeader}>
                      <Text style={styles.slotTime}>
                        📅 {new Date(item.start_time).toLocaleDateString('fr-FR')}
                      </Text>
                      <Text style={styles.slotHours}>
                        {new Date(item.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {new Date(item.end_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                    {expandedSlot === item.id && (
                      <View style={styles.expandedSlot}>
                        <Text style={styles.slotStatus}>✓ Disponible</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingBottom: 12 }}
              />
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Aucun créneau créé. Commencez à ajouter vos disponibilités.</Text>
              </View>
            )}

            {/* Pending Bookings */}
            <Text style={styles.sectionTitle}>Demandes de réservation en attente</Text>
            {pendingBookings.length > 0 ? (
              <FlatList
                scrollEnabled={false}
                data={pendingBookings}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <View style={styles.pendingBookingCard}>
                    <View style={styles.pendingHeader}>
                      <View>
                        <Text style={styles.bookingTitle}>{item.title}</Text>
                        <Text style={styles.bookingClient}>👤 {item.client_name || 'Client'}</Text>
                      </View>
                      <View style={[styles.statusBadge, item.status === 'Refusé' ? styles.statusRefused : styles.statusPending]}>
                        <Text style={styles.statusBadgeText}>{item.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.bookingTime}>
                      📅 {new Date(item.date).toLocaleString('fr-FR')}
                    </Text>
                    <View style={styles.bookingActions}>
                      <TouchableOpacity style={styles.acceptButton} onPress={() => handleAccept(item.id)} disabled={isLoading}>
                        <Text style={styles.acceptText}>✓ Accepter</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.declineButton} onPress={() => handleDecline(item.id)} disabled={isLoading}>
                        <Text style={styles.declineText}>✕ Refuser</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
                contentContainerStyle={{ paddingBottom: 12 }}
              />
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Aucune demande en attente.</Text>
              </View>
            )}

            {/* Confirmed Bookings */}
            <Text style={styles.sectionTitle}>Réservations confirmées</Text>
            {confirmedBookings.length > 0 ? (
              <FlatList
                scrollEnabled={false}
                data={confirmedBookings}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <View style={styles.bookingCard}>
                    <Text style={styles.bookingTitle}>{item.title}</Text>
                    <Text style={styles.bookingClient}>👤 {item.client_name || 'Client'}</Text>
                    <Text style={styles.bookingTime}>
                      📅 {new Date(item.date).toLocaleString('fr-FR')}
                    </Text>
                  </View>
                )}
                contentContainerStyle={{ paddingBottom: 24 }}
              />
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Aucune réservation confirmée pour le moment.</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.notProfessionalMessage}>
            <Text style={styles.notProfessionalText}>Cette section est réservée aux professionnels.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, padding: 16 },
  form: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  formTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 12 },
  input: { backgroundColor: '#f8fafc', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 10, fontSize: 14 },
  timeRow: { flexDirection: 'row', gap: 8 },
  timeInput: { flex: 1, marginBottom: 10 },
  button: { backgroundColor: '#111827', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 12 },
  slotCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  slotTime: { fontSize: 13, fontWeight: '700', color: '#111' },
  slotHours: { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  expandedSlot: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  slotStatus: { fontSize: 12, color: '#10b981', fontWeight: '700' },
  pendingBookingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  pendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusPending: {
    backgroundColor: '#fef3c7',
  },
  statusRefused: {
    backgroundColor: '#fee2e2',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#111',
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bookingTitle: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 4 },
  bookingClient: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  bookingTime: { fontSize: 12, color: '#9ca3af', marginBottom: 10 },
  bookingActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: { flex: 1, backgroundColor: '#d1fae5', paddingVertical: 8, borderRadius: 6, alignItems: 'center' },
  acceptText: { color: '#065f46', fontWeight: '700', fontSize: 11 },
  declineButton: { flex: 1, backgroundColor: '#fee2e2', paddingVertical: 8, borderRadius: 6, alignItems: 'center' },
  declineText: { color: '#991b1b', fontWeight: '700', fontSize: 11 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { fontSize: 13, color: '#6b7280', textAlign: 'center' },
  notProfessionalMessage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notProfessionalText: { fontSize: 14, color: '#6b7280' },
});
