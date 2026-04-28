import React, { useEffect, useState } from 'react';
import { Platform, View, Text, TouchableOpacity, FlatList, StyleSheet, ScrollView, Alert } from 'react-native';
import * as Location from 'expo-location';
import { useUser } from '../components/UserContext';
import { fetchLocations, upsertMyLocation } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

const NativeMap = ({ children, style }) => {
  if (Platform.OS === 'web') return null;
  try {
    const rnMaps = eval("require('react-native-maps')");
    const MapView = rnMaps.default || rnMaps;
    return <MapView style={style}>{children}</MapView>;
  } catch (error) {
    return null;
  }
};

const NativeMarker = ({ coordinate, title, description }) => {
  if (Platform.OS === 'web') return null;
  try {
    const rnMaps = eval("require('react-native-maps')");
    const Marker = rnMaps.Marker;
    return <Marker coordinate={coordinate} title={title} description={description} />;
  } catch (error) {
    return null;
  }
};

export default function MapScreen({ navigation }) {
  const { token, user } = useUser();
  const [locations, setLocations] = useState([]);
  const [showProfessionals, setShowProfessionals] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetchLocations(token).then((response) => setLocations(response.data)).catch(() => setLocations([]));
  }, [token]);

  const refresh = async () => {
    const response = await fetchLocations(token);
    setLocations(response.data);
  };

  const handleSyncMyLocation = async () => {
    if (!token) return;
    setSyncing(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission requise', 'Active la localisation pour afficher les pros à proximité.');
        return;
      }
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      await upsertMyLocation(token, {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
        label: user?.role === 'professional' ? 'Position du cabinet' : 'Ma position',
      });
      await refresh();
      Alert.alert('Position mise à jour', 'Ta localisation a été synchronisée.');
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de synchroniser la localisation.');
    } finally {
      setSyncing(false);
    }
  };

  const filteredLocations = locations.filter((item) => (showProfessionals ? item.role === 'professional' : item.role === 'owner'));

  const renderLocationItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.locationCard, selectedLocation?.id === item.id && styles.locationCardSelected]}
      onPress={() => setSelectedLocation(selectedLocation?.id === item.id ? null : item)}
    >
      <View style={styles.locationHeader}>
        <Text style={styles.locationName}>{item.name}</Text>
        <Text style={styles.locationDistance}>{item.distance || '?'} km</Text>
      </View>
      <Text style={styles.locationAddress}>{item.address || 'Adresse non disponible'}</Text>
      <View style={styles.locationMeta}>
        <Text style={styles.locationRole}>{showProfessionals ? 'Professionnel' : 'Utilisateur'}</Text>
        <Text style={styles.locationPhone}>{item.phone || '📱 Non fourni'}</Text>
      </View>
      {selectedLocation?.id === item.id && (
        <View style={styles.expandedInfo}>
          <Text style={styles.expandedLabel}>Coordonnées GPS:</Text>
          <Text style={styles.expandedValue}>{item.latitude}, {item.longitude}</Text>
          {showProfessionals && (
            <TouchableOpacity
              style={styles.contactButton}
              onPress={() => navigation.navigate('BookingCreate')}
            >
              <Text style={styles.contactButtonText}>Réserver une prestation</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Carte géographique"
        onBack={() => navigation.goBack()}
      />
      
      <ScrollView style={styles.content}>
        <Text style={styles.subtitle}>Professionnels et utilisateurs proches</Text>

        <TouchableOpacity style={styles.syncButton} onPress={handleSyncMyLocation} disabled={syncing}>
          <Text style={styles.syncButtonText}>{syncing ? 'Synchronisation...' : '📍 Synchroniser ma position'}</Text>
        </TouchableOpacity>

        {/* Toggle Section */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleButton, showProfessionals && styles.toggleActive]}
            onPress={() => { setShowProfessionals(true); setSelectedLocation(null); }}
          >
            <Text style={[styles.toggleText, showProfessionals && styles.toggleTextActive]}>
              👔 Professionnels
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, !showProfessionals && styles.toggleActive]}
            onPress={() => { setShowProfessionals(false); setSelectedLocation(null); }}
          >
            <Text style={[styles.toggleText, !showProfessionals && styles.toggleTextActive]}>
              👤 Utilisateurs
            </Text>
          </TouchableOpacity>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>
            {showProfessionals
              ? '👔 Professionnels à proximité'
              : '👤 Utilisateurs de la plateforme'}
          </Text>
          <Text style={styles.infoText}>
            {showProfessionals
              ? 'Découvrez les prestataires et réservez une prestation'
              : 'Connectez-vous avec d\'autres utilisateurs'}
          </Text>
        </View>

        {/* Locations List */}
        {filteredLocations.length > 0 ? (
          <FlatList
            scrollEnabled={false}
            data={filteredLocations}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderLocationItem}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Aucun professionnel à proximité</Text>
            <Text style={styles.emptyStateSubtitle}>
              {showProfessionals
                ? 'Aucun prestataire trouvé dans votre zone.'
                : 'Aucun utilisateur trouvé.'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, padding: 16 },
  subtitle: { fontSize: 16, color: '#6b7280', marginBottom: 20, fontWeight: '600' },
  syncButton: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  syncButtonText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  toggleActive: { backgroundColor: '#111827', borderColor: '#111827' },
  toggleText: { color: '#111', fontWeight: '700', fontSize: 13 },
  toggleTextActive: { color: '#fff' },
  infoBox: {
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#e96f40',
  },
  infoTitle: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 4 },
  infoText: { fontSize: 12, color: '#6b7280' },
  locationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  locationCardSelected: {
    borderWidth: 2,
    borderColor: '#e96f40',
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationName: { fontSize: 16, fontWeight: '700', color: '#111', flex: 1 },
  locationDistance: { fontSize: 13, color: '#e96f40', fontWeight: '700' },
  locationAddress: { fontSize: 13, color: '#6b7280', marginBottom: 8 },
  locationMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  locationRole: { fontSize: 12, color: '#9ca3af', fontWeight: '600' },
  locationPhone: { fontSize: 12, color: '#9ca3af' },
  expandedInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  expandedLabel: { fontSize: 11, color: '#6b7280', fontWeight: '700', marginBottom: 4 },
  expandedValue: { fontSize: 13, color: '#111', marginBottom: 12 },
  contactButton: {
    backgroundColor: '#e96f40',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  contactButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  emptyStateSubtitle: { fontSize: 13, color: '#6b7280', textAlign: 'center', paddingHorizontal: 20 },
});
