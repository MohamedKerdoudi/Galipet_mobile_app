import React, { useEffect, useState } from 'react';
import { Platform, View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Modal, ScrollView } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchHistoryWithMap, fetchBookingDetails } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

const NativeMap = ({ children, style, initialRegion }) => {
  if (Platform.OS === 'web') return null;
  try {
    const rnMaps = eval("require('react-native-maps')");
    const MapView = rnMaps.default || rnMaps;
    return (
      <MapView style={style} initialRegion={initialRegion}>
        {children}
      </MapView>
    );
  } catch (error) {
    return null;
  }
};

const NativeMarker = ({ coordinate, title, description, onPress, pinColor = '#EF4444' }) => {
  if (Platform.OS === 'web') return null;
  try {
    const rnMaps = eval("require('react-native-maps')");
    const Marker = rnMaps.Marker;
    return (
      <Marker
        coordinate={coordinate}
        title={title}
        description={description}
        pinColor={pinColor}
        onPress={onPress}
      />
    );
  } catch (error) {
    return null;
  }
};

export default function MapScreenWithHistory({ navigation }) {
  const { token } = useUser();
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [filterType, setFilterType] = useState('all'); // all, completed, pending
  const [sortBy, setSortBy] = useState('date'); // date, provider, status

  useEffect(() => {
    if (!token) return;
    loadHistoryWithMap();
  }, [token]);

  const loadHistoryWithMap = async () => {
    try {
      setLoading(true);
      const response = await fetchHistoryWithMap(token);
      setHistoryData(response.data || []);
    } catch (error) {
      console.error('Error loading history map:', error);
      setHistoryData([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedData = historyData
    .filter(item => {
      if (filterType === 'all') return true;
      if (filterType === 'completed') return item.status === 'Terminé' || item.status === 'Completed';
      if (filterType === 'pending') return item.status !== 'Terminé' && item.status !== 'Completed';
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'provider') return (a.provider_name || '').localeCompare(b.provider_name || '');
      return 0;
    });

  const handleMarkerPress = (booking) => {
    setSelectedBooking(booking);
    setDetailsModalVisible(true);
  };

  const calculateMapRegion = () => {
    if (filteredAndSortedData.length === 0) {
      return { latitude: 48.8566, longitude: 2.3522, latitudeDelta: 0.5, longitudeDelta: 0.5 };
    }

    let minLat = filteredAndSortedData[0].location.latitude;
    let maxLat = filteredAndSortedData[0].location.latitude;
    let minLng = filteredAndSortedData[0].location.longitude;
    let maxLng = filteredAndSortedData[0].location.longitude;

    filteredAndSortedData.forEach(item => {
      if (item.location.latitude) minLat = Math.min(minLat, item.location.latitude);
      if (item.location.latitude) maxLat = Math.max(maxLat, item.location.latitude);
      if (item.location.longitude) minLng = Math.min(minLng, item.location.longitude);
      if (item.location.longitude) maxLng = Math.max(maxLng, item.location.longitude);
    });

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const deltaLat = Math.max((maxLat - minLat) * 1.5, 0.1);
    const deltaLng = Math.max((maxLng - minLng) * 1.5, 0.1);

    return {
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: deltaLat,
      longitudeDelta: deltaLng,
    };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'Non spécifié';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getStatusColor = (status) => {
    if (status === 'Terminé' || status === 'Completed') return '#10B981';
    if (status === 'En cours' || status === 'In Progress') return '#F59E0B';
    if (status === 'Annulé' || status === 'Cancelled') return '#EF4444';
    return '#6B7280';
  };

  const renderHistoryCard = ({ item }) => (
    <TouchableOpacity
      style={styles.historyCard}
      onPress={() => handleMarkerPress(item)}
    >
      <View style={styles.historyCardHeader}>
        <View style={styles.historyCardTitleSection}>
          <Text style={styles.historyCardTitle}>{item.title}</Text>
          <Text style={styles.historyCardProvider}>{item.provider_name || item.provider}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) + '20', borderColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status}
          </Text>
        </View>
      </View>

      <View style={styles.historyCardDetails}>
        <Text style={styles.detailLabel}>📍 Localisation:</Text>
        <Text style={styles.detailValue}>{item.location.address || 'Adresse non disponible'}</Text>

        <Text style={styles.detailLabel}>📅 Date:</Text>
        <Text style={styles.detailValue}>{formatDate(item.date)}</Text>

        <Text style={styles.detailLabel}>⏱️ Durée:</Text>
        <Text style={styles.detailValue}>{formatDuration(item.duration)}</Text>

        {item.report && (
          <>
            <Text style={styles.detailLabel}>📝 Rapport:</Text>
            <Text style={styles.detailValue} numberOfLines={2}>
              {item.report}
            </Text>
          </>
        )}

        {item.notes && (
          <>
            <Text style={styles.detailLabel}>📌 Notes:</Text>
            <Text style={styles.detailValue} numberOfLines={2}>
              {item.notes}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <HeaderWithBack navigation={navigation} title="Historique des Prestations" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EF4444" />
          <Text style={styles.loadingText}>Chargement de l'historique...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderWithBack navigation={navigation} title="Historique avec Géolocalisation" />

      {/* Filtres et Tri */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'all' && styles.filterButtonActive]}
            onPress={() => setFilterType('all')}
          >
            <Text style={[styles.filterButtonText, filterType === 'all' && styles.filterButtonTextActive]}>
              Tous
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'completed' && styles.filterButtonActive]}
            onPress={() => setFilterType('completed')}
          >
            <Text style={[styles.filterButtonText, filterType === 'completed' && styles.filterButtonTextActive]}>
              Complétés
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filterType === 'pending' && styles.filterButtonActive]}
            onPress={() => setFilterType('pending')}
          >
            <Text style={[styles.filterButtonText, filterType === 'pending' && styles.filterButtonTextActive]}>
              En cours
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Carte */}
      {Platform.OS !== 'web' ? (
        <NativeMap
          style={styles.map}
          initialRegion={calculateMapRegion()}
        >
          {filteredAndSortedData.map((item) => (
            <NativeMarker
              key={item.id}
              coordinate={{
                latitude: item.location.latitude || 48.8566,
                longitude: item.location.longitude || 2.3522,
              }}
              title={item.title}
              description={item.provider_name || item.provider}
              pinColor={getStatusColor(item.status)}
              onPress={() => handleMarkerPress(item)}
            />
          ))}
        </NativeMap>
      ) : (
        <View style={styles.webMapPlaceholder}>
          <Text style={styles.webMapPlaceholderText}>Carte disponible uniquement sur l'application mobile</Text>
        </View>
      )}

      {/* Liste des interventions */}
      <Text style={styles.sectionTitle}>Détail des interventions ({filteredAndSortedData.length})</Text>
      {filteredAndSortedData.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Aucune intervention enregistrée</Text>
        </View>
      ) : (
        <FlatList
          data={filteredAndSortedData}
          keyExtractor={(item) => `${item.id}`}
          renderItem={renderHistoryCard}
          contentContainerStyle={styles.listContent}
          scrollEnabled={false}
        />
      )}

      {/* Modal de détails */}
      <Modal
        visible={detailsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setDetailsModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>

            <ScrollView contentContainerStyle={styles.modalScrollContent}>
              <Text style={styles.modalTitle}>{selectedBooking?.title}</Text>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>📋 Informations Prestataire</Text>
                <Text style={styles.modalDetailLabel}>Nom:</Text>
                <Text style={styles.modalDetailValue}>{selectedBooking?.provider_name || 'Non spécifié'}</Text>
                <Text style={styles.modalDetailLabel}>Service:</Text>
                <Text style={styles.modalDetailValue}>{selectedBooking?.provider || 'Non spécifié'}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>📍 Localisation</Text>
                <Text style={styles.modalDetailLabel}>Adresse:</Text>
                <Text style={styles.modalDetailValue}>{selectedBooking?.location.address || 'Non disponible'}</Text>
                <Text style={styles.modalDetailLabel}>Coordonnées:</Text>
                <Text style={styles.modalDetailValue}>
                  {selectedBooking?.location.latitude.toFixed(4)}, {selectedBooking?.location.longitude.toFixed(4)}
                </Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>📅 Chronologie</Text>
                <Text style={styles.modalDetailLabel}>Date de rendez-vous:</Text>
                <Text style={styles.modalDetailValue}>{formatDate(selectedBooking?.date)}</Text>
                <Text style={styles.modalDetailLabel}>Complété le:</Text>
                <Text style={styles.modalDetailValue}>{formatDate(selectedBooking?.completion_time)}</Text>
                <Text style={styles.modalDetailLabel}>Durée totale:</Text>
                <Text style={styles.modalDetailValue}>{formatDuration(selectedBooking?.duration)}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>📝 Rapport d'Intervention</Text>
                {selectedBooking?.report ? (
                  <Text style={styles.modalDetailValue}>{selectedBooking.report}</Text>
                ) : (
                  <Text style={styles.modalDetailValue}>Aucun rapport enregistré</Text>
                )}
              </View>

              {selectedBooking?.notes && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>📌 Notes additionnelles</Text>
                  <Text style={styles.modalDetailValue}>{selectedBooking.notes}</Text>
                </View>
              )}

              <View style={styles.modalSection}>
                <View
                  style={[
                    styles.statusBadgeLarge,
                    { backgroundColor: getStatusColor(selectedBooking?.status) + '20', borderColor: getStatusColor(selectedBooking?.status) },
                  ]}
                >
                  <Text style={[styles.statusTextLarge, { color: getStatusColor(selectedBooking?.status) }]}>
                    Statut: {selectedBooking?.status}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff7f1',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersScroll: {
    paddingRight: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  filterButtonActive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  map: {
    height: 300,
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  webMapPlaceholder: {
    height: 200,
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  webMapPlaceholderText: {
    fontSize: 14,
    color: '#6B7280',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  historyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  historyCardTitleSection: {
    flex: 1,
  },
  historyCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  historyCardProvider: {
    fontSize: 13,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  historyCardDetails: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 8,
  },
  detailValue: {
    fontSize: 13,
    color: '#111827',
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingTop: 20,
  },
  modalCloseButton: {
    alignSelf: 'flex-end',
    marginRight: 16,
    marginTop: 8,
    padding: 8,
  },
  modalCloseText: {
    fontSize: 24,
    color: '#6B7280',
  },
  modalScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 30,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 20,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  modalDetailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 8,
  },
  modalDetailValue: {
    fontSize: 14,
    color: '#111827',
    marginTop: 2,
  },
  statusBadgeLarge: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusTextLarge: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
