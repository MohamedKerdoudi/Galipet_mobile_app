import React, { useEffect, useState } from 'react';
import { Platform, View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchLocations } from '../services/api';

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
  const { token } = useUser();
  const [locations, setLocations] = useState([]);
  const [showProfessionals, setShowProfessionals] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetchLocations(token).then((response) => setLocations(response.data)).catch(() => setLocations([]));
  }, [token]);

  const filteredLocations = locations.filter((item) => (showProfessionals ? item.role === 'professional' : item.role === 'owner'));

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        {navigation ? (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Retour</Text>
          </TouchableOpacity>
        ) : null}
        <Text style={styles.title}>Carte géographique</Text>
      </View>
      <Text style={styles.subtitle}>Proches de votre position</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity style={[styles.toggleButton, showProfessionals && styles.toggleActive]} onPress={() => setShowProfessionals(true)}>
          <Text style={[styles.toggleText, showProfessionals && styles.toggleTextActive]}>Professionnels</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleButton, !showProfessionals && styles.toggleActive]} onPress={() => setShowProfessionals(false)}>
          <Text style={[styles.toggleText, !showProfessionals && styles.toggleTextActive]}>Utilisateurs</Text>
        </TouchableOpacity>
      </View>

      {Platform.OS === 'web' ? (
        <View style={styles.webPlaceholder}>
          <Text style={styles.webPlaceholderTitle}>Carte non disponible sur le web</Text>
          <Text style={styles.webPlaceholderText}>Utilisez l’application mobile pour voir la vue cartographique interactive.</Text>
        </View>
      ) : (
        <NativeMap
          style={styles.map}
          initialRegion={{ latitude: 48.8566, longitude: 2.3522, latitudeDelta: 0.5, longitudeDelta: 0.5 }}
        >
          {filteredLocations.map((item) => (
            <NativeMarker
              key={item.id}
              coordinate={{ latitude: item.latitude, longitude: item.longitude }}
              title={item.name}
              description={item.label || item.role}
            />
          ))}
        </NativeMap>
      )}

      <FlatList
        data={filteredLocations}
        keyExtractor={(item) => `${item.role}-${item.id}`}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>{item.label || item.role}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  title: { fontSize: 32, fontWeight: '800', color: '#111', marginTop: 24, marginLeft: 24, marginRight: 60 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20, paddingHorizontal: 16 },
  backButton: { padding: 8, paddingRight: 12, borderRadius: 8, backgroundColor: '#fff' },
  backButtonText: { fontSize: 14, color: '#111', fontWeight: '700' },
  subtitle: { fontSize: 16, color: '#6b7280', marginBottom: 16, marginLeft: 24 },
  toggleRow: { flexDirection: 'row', justifyContent: 'center', marginHorizontal: 24, marginBottom: 12 },
  toggleButton: { flex: 1, paddingVertical: 12, marginHorizontal: 6, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center' },
  toggleActive: { backgroundColor: '#111827', borderColor: '#111827' },
  toggleText: { color: '#6b7280', fontWeight: '700' },
  toggleTextActive: { color: '#fff' },
  map: { height: 260, marginHorizontal: 24, borderRadius: 24 },
  webPlaceholder: { marginHorizontal: 24, backgroundColor: '#fff', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#e2e8f0' },
  webPlaceholderTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  webPlaceholderText: { color: '#6b7280' },
  card: { backgroundColor: '#fff', padding: 18, borderRadius: 24, marginHorizontal: 24, marginTop: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111' },
  cardSubtitle: { color: '#6b7280', marginTop: 4 },
});
