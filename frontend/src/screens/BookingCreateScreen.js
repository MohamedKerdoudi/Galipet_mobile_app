import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchServices, createBooking, fetchLocations, fetchProfessionalsRandom } from '../services/api';

export default function BookingCreateScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [date, setDate] = useState('2026-05-01 14:00');
  const [notes, setNotes] = useState('');
  const { token } = useUser();

  // Example professionals always shown
  const EXAMPE_PROVIDERS = [
    { id: null, name: 'Dr. Léa Martin', email: 'lea@example.com', phone: '+33 6 01 02 03 04' },
    { id: null, name: 'Dr. Armand Dupont', email: 'armand@example.com', phone: '+33 6 05 06 07 08' },
    { id: null, name: 'Dr. Camille Bernard', email: 'camille@example.com', phone: '+33 6 09 10 11 12' },
  ];

  useEffect(() => {
    if (!token) return;
    fetchServices(token).then((response) => setServices(response.data)).catch(() => setServices([]));
    // Always include example professionals + real ones
    Promise.all([
      fetchLocations(token),
      fetchProfessionalsRandom(token, 5),
    ])
      .then(([locRes, randRes]) => {
        const existing = (locRes.data || []).filter((item) => item.role === 'professional').map(p => ({ id: p.id, name: p.name, email: p.email, phone: p.phone }));
        const random = (randRes?.data || []).map(p => ({ id: p.id, name: p.name, email: p.email, phone: p.phone }));
        // Always include example professionals
        const merged = [...EXAMPE_PROVIDERS];
        existing.forEach(p => { if (!merged.find(e => e.id === p.id && p.id !== null)) merged.push(p); });
        random.forEach(p => { if (!merged.find(e => e.id === p.id && p.id !== null)) merged.push(p); });
        setProviders(merged);
      })
      .catch(() => setProviders(EXAMPE_PROVIDERS));
  }, [token]);

  const handleCreate = async () => {
    if (!selectedService || !selectedProvider || !date) {
      return Alert.alert('Erreur', 'Sélectionnez un service, un professionnel et une date.');
    }
    try {
      await createBooking(token, {
        title: `${selectedService.title} avec ${selectedProvider.name}`,
        provider: selectedProvider.name,
        provider_id: selectedProvider?.id ?? null,
        service_id: selectedService.id,
        date,
        status: 'Confirmé',
      });
      Alert.alert('Réservation créée', 'Votre rendez-vous a bien été pris en compte.');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de créer la réservation.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nouvelle réservation</Text>
      <View style={{flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginTop:0, paddingHorizontal:6}}>
        <Text style={{fontSize:12, color:'#6b7280'}}>Mode virtuels: {debugVirtual ? 'ON' : 'OFF'}</Text>
        <TouchableOpacity onPress={()=>setDebugVirtual(d=>!d)} style={{padding:6, borderRadius:6, backgroundColor:'#fff', borderWidth:1, borderColor:'#e5e7eb'}}>
          <Text style={{fontSize:12, color:'#374151'}}>{debugVirtual ? 'Désactiver' : 'Activer'}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.label}>Service</Text>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.badge, selectedService?.id === item.id && styles.badgeSelected]}
            onPress={() => setSelectedService(item)}
          >
            <Text style={[styles.badgeText, selectedService?.id === item.id && styles.badgeTextSelected]}>{item.title}</Text>
          </TouchableOpacity>
        )}
      />
      <Text style={styles.label}>Professionnel</Text>
      <FlatList
        data={providers}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.badge, selectedProvider?.id === item.id && styles.badgeSelected]}
            onPress={() => setSelectedProvider(item)}
          >
            <Text style={[styles.badgeText, selectedProvider?.id === item.id && styles.badgeTextSelected]}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
      <Text style={styles.label}>Date / heure</Text>
      <TextInput style={styles.input} placeholder="YYYY-MM-DD HH:mm" value={date} onChangeText={setDate} />
      <Text style={styles.label}>Notes</Text>
      <TextInput style={[styles.input, styles.notesInput]} placeholder="Informations supplémentaires" value={notes} onChangeText={setNotes} multiline />
      <TouchableOpacity style={styles.button} onPress={handleCreate}>
        <Text style={styles.buttonText}>Confirmer la réservation</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', color: '#111', marginBottom: 20 },
  label: { fontSize: 14, color: '#6b7280', marginTop: 12, marginBottom: 8 },
  badge: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, marginRight: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  badgeSelected: { backgroundColor: '#111827', borderColor: '#111827' },
  badgeText: { color: '#111' },
  badgeTextSelected: { color: '#fff' },
  input: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  notesInput: { height: 100, textAlignVertical: 'top' },
  button: { backgroundColor: '#e96f40', marginTop: 24, paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});
