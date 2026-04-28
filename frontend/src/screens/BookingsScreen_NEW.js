import React, { useEffect, useState, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchBookings, cancelBooking } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function BookingsScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const { token, user } = useUser();
  const refreshIntervalRef = useRef(null);

  const loadBookings = async () => {
    if (!token) return;
    try {
      const response = await fetchBookings(token);
      setBookings(response.data || []);
    } catch (err) {
      console.error('Error loading bookings:', err);
    }
  };

  useEffect(() => {
    loadBookings();

    // Auto-refresh bookings every 5 seconds to show status updates
    refreshIntervalRef.current = setInterval(() => {
      loadBookings();
    }, 5000);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [token]);

  const handleCancel = async (bookingId) => {
    Alert.alert(
      'Annuler la réservation',
      'Êtes-vous sûr de vouloir annuler cette réservation?',
      [
        { text: 'Non' },
        {
          text: 'Oui',
          onPress: async () => {
            try {
              await cancelBooking(token, bookingId);
              setBookings((current) => current.map((item) =>
                item.id === bookingId ? { ...item, status: 'Annulé' } : item
              ));
              Alert.alert('Réservation annulée', 'Votre rendez-vous a bien été annulé.');
              // Reload to ensure sync with backend
              await loadBookings();
            } catch (err) {
              Alert.alert('Erreur', 'Impossible d\'annuler la réservation.');
            }
          }
        }
      ]
    );
  };

  const filteredBookings = filter === 'all'
    ? bookings
    : bookings.filter((b) => b.status === filter);

  const stats = {
    upcoming: bookings.filter((b) => b.status !== 'Terminé' && b.status !== 'Annulé').length,
    completed: bookings.filter((b) => b.status === 'Terminé').length,
    cancelled: bookings.filter((b) => b.status === 'Annulé').length,
  };

  const renderBookingItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSubtitle}>{item.provider}</Text>
        </View>
        <View style={[styles.statusBadge, getStatusColor(item.status)]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.cardDate}>📅 {new Date(item.date).toLocaleDateString('fr-FR')} - {new Date(item.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</Text>

      {expandedId === item.id && (
        <View style={styles.expandedContent}>
          <View style={styles.detailsSection}>
            <Text style={styles.detailLabel}>Date complète:</Text>
            <Text style={styles.detailValue}>{new Date(item.date).toLocaleString('fr-FR')}</Text>
            
            <Text style={styles.detailLabel}>Statut:</Text>
            <Text style={styles.detailValue}>{item.status}</Text>
          </View>

          <View style={styles.actionButtons}>
            {item.status !== 'Annulé' && item.status !== 'Terminé' && (
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={() => handleCancel(item.id)}
              >
                <Text style={styles.cancelButtonText}>Annuler le RDV</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Réservations"
        onBack={() => navigation.goBack()}
      />
      <ScrollView style={styles.content}>
        {/* Stats Section */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.upcoming}</Text>
            <Text style={styles.statLabel}>À venir</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Terminées</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.cancelled}</Text>
            <Text style={styles.statLabel}>Annulées</Text>
          </View>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>Toutes</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'Confirmé' && styles.filterButtonActive]}
            onPress={() => setFilter('Confirmé')}
          >
            <Text style={[styles.filterText, filter === 'Confirmé' && styles.filterTextActive]}>Confirmées</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'Terminé' && styles.filterButtonActive]}
            onPress={() => setFilter('Terminé')}
          >
            <Text style={[styles.filterText, filter === 'Terminé' && styles.filterTextActive]}>Terminées</Text>
          </TouchableOpacity>
        </View>

        {/* Bookings List */}
        {filteredBookings.length > 0 ? (
          <FlatList
            scrollEnabled={false}
            data={filteredBookings}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderBookingItem}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Aucune réservation</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('BookingCreate')}
            >
              <Text style={styles.createButtonText}>+ Créer une réservation</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      {filteredBookings.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('BookingCreate')}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function getStatusColor(status) {
  switch (status) {
    case 'Confirmé':
      return styles.statusConfirmed;
    case 'Terminé':
      return styles.statusCompleted;
    case 'Annulé':
      return styles.statusCancelled;
    default:
      return styles.statusPending;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, padding: 16 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: { fontSize: 24, fontWeight: '800', color: '#e96f40', marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#6b7280', fontWeight: '600' },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  filterButtonActive: { backgroundColor: '#111827', borderColor: '#111827' },
  filterText: { fontSize: 12, color: '#6b7280', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: '#6b7280' },
  cardDate: { fontSize: 13, color: '#9ca3af', marginBottom: 8 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  statusConfirmed: { backgroundColor: '#dbeafe' },
  statusCompleted: { backgroundColor: '#d1fae5' },
  statusCancelled: { backgroundColor: '#fee2e2' },
  statusPending: { backgroundColor: '#fef3c7' },
  statusText: { fontSize: 11, fontWeight: '700', color: '#111' },
  expandedContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  detailsSection: {
    marginBottom: 12,
  },
  detailLabel: { fontSize: 11, color: '#6b7280', fontWeight: '700', marginTop: 8, marginBottom: 2 },
  detailValue: { fontSize: 13, color: '#111' },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: { backgroundColor: '#fee2e2', borderWidth: 1, borderColor: '#fca5a5' },
  cancelButtonText: { color: '#991b1b', fontWeight: '700', fontSize: 12 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 20 },
  createButton: {
    backgroundColor: '#e96f40',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  createButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e96f40',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  fabText: { fontSize: 28, color: '#fff', fontWeight: '700' },
});
