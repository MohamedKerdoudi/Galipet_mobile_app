import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchBookings } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function HistoryScreen({ navigation }) {
  const [completedBookings, setCompletedBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const { token, user } = useUser();

  useEffect(() => {
    if (token) {
      fetchBookings(token)
        .then((response) => {
          const completed = response.data.filter((b) => b.status === 'Terminé' || b.status === 'Completed');
          setCompletedBookings(completed);
        })
        .catch(() => setCompletedBookings([]));
    }
  }, [token]);

  const handleAddReport = (bookingId) => {
    Alert.alert(
      'Compte-rendu d\'intervention',
      'La fonctionnalité de compte-rendu vocal est disponible pour les professionnels.',
      [{ text: 'OK' }]
    );
  };

  const renderHistoryItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => setSelectedBooking(selectedBooking?.id === item.id ? null : item)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardDate}>{new Date(item.date).toLocaleDateString('fr-FR')}</Text>
      </View>
      <Text style={styles.cardSubtitle}>{item.provider}</Text>
      <Text style={styles.cardStatus}>{item.status}</Text>

      {selectedBooking?.id === item.id && (
        <View style={styles.expandedContent}>
          <Text style={styles.detailLabel}>Date et heure:</Text>
          <Text style={styles.detailValue}>{new Date(item.date).toLocaleString('fr-FR')}</Text>
          
          <Text style={styles.detailLabel}>Professionnel:</Text>
          <Text style={styles.detailValue}>{item.provider}</Text>

          {item.report && (
            <>
              <Text style={styles.detailLabel}>Compte-rendu:</Text>
              <Text style={styles.detailValue}>{item.report}</Text>
            </>
          )}

          {user?.role === 'professional' && item.status === 'Terminé' && !item.report && (
            <TouchableOpacity
              style={styles.reportButton}
              onPress={() => handleAddReport(item.id)}
            >
              <Text style={styles.reportButtonText}>Ajouter un compte-rendu</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Historique des prestations"
        onBack={() => navigation.goBack()}
      />
      <ScrollView style={styles.content}>
        <View style={styles.statsSection}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{completedBookings.length}</Text>
            <Text style={styles.statLabel}>Prestations complétées</Text>
          </View>
        </View>

        {completedBookings.length > 0 ? (
          <FlatList
            scrollEnabled={false}
            data={completedBookings}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderHistoryItem}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Aucune prestation complétée</Text>
            <Text style={styles.emptyStateSubtitle}>
              Les prestations terminées apparaîtront ici pour archivage et traçabilité.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff7f1',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsSection: {
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#e96f40',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
  },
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
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
    flex: 1,
  },
  cardDate: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '600',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  cardStatus: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '700',
  },
  expandedContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#111',
    marginBottom: 8,
  },
  reportButton: {
    marginTop: 16,
    backgroundColor: '#e96f40',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  reportButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
