import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, ScrollView } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchServices, createBooking, fetchLocations } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function BookingCreateScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const { token } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchServices(token).then((response) => setServices(response.data)).catch(() => setServices([]));
    fetchLocations(token).then((response) => setProviders(response.data.filter((item) => item.role === 'professional'))).catch(() => setProviders([]));
  }, [token]);

  const handleCreate = async () => {
    if (!selectedService || !selectedProvider || !date || !time) {
      return Alert.alert('Erreur', 'Sélectionnez un service, un professionnel, une date et une heure.');
    }
    try {
      const dateTime = `${date}T${time}:00`;
      await createBooking(token, {
        title: `${selectedService.title} avec ${selectedProvider.name}`,
        provider: selectedProvider.name,
        providerId: selectedProvider.id,
        serviceId: selectedService.id,
        date: dateTime,
        status: 'Confirmé',
        notes,
      });
      Alert.alert(
        'Réservation créée',
        'Votre rendez-vous a bien été pris en compte. Un email de confirmation a été envoyé.'
      );
      navigation.goBack();
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de créer la réservation.');
    }
  };

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Nouvelle réservation"
        onBack={() => navigation.goBack()}
      />
      <ScrollView style={styles.content}>
        {/* Service Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Choisir un service</Text>
          {services.length > 0 ? (
            <FlatList
              scrollEnabled={false}
              data={services}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.serviceCard,
                    selectedService?.id === item.id && styles.serviceCardSelected,
                  ]}
                  onPress={() => setSelectedService(item)}
                >
                  <View style={styles.serviceCardContent}>
                    <Text style={styles.serviceTitle}>{item.title}</Text>
                    <Text style={styles.serviceDesc}>{item.description}</Text>
                    <Text style={styles.servicePrice}>{Number(item.price).toFixed(2)} €</Text>
                  </View>
                  {selectedService?.id === item.id && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          ) : (
            <Text style={styles.emptyText}>Aucun service disponible</Text>
          )}
        </View>

        {/* Provider Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Choisir un professionnel</Text>
          {providers.length > 0 ? (
            <FlatList
              scrollEnabled={false}
              data={providers}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.providerCard,
                    selectedProvider?.id === item.id && styles.providerCardSelected,
                  ]}
                  onPress={() => setSelectedProvider(item)}
                >
                  <View style={styles.providerCardContent}>
                    <Text style={styles.providerName}>{item.name}</Text>
                    <Text style={styles.providerDistance}>{item.distance || '?'} km • {item.address}</Text>
                  </View>
                  {selectedProvider?.id === item.id && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          ) : (
            <Text style={styles.emptyText}>Aucun professionnel disponible</Text>
          )}
        </View>

        {/* Date & Time Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Choisir la date et l'heure</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD (ex: 2026-05-15)"
            value={date}
            onChangeText={setDate}
          />
          <TextInput
            style={styles.input}
            placeholder="HH:MM (ex: 14:30)"
            value={time}
            onChangeText={setTime}
          />
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Informations supplémentaires (optionnel)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Décrivez votre demande (allergies, remarques particulières...)"
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        {/* Summary */}
        {selectedService && selectedProvider && (
          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Résumé de votre réservation</Text>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Service:</Text>
              <Text style={styles.summaryValue}>{selectedService.title}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Professionnel:</Text>
              <Text style={styles.summaryValue}>{selectedProvider.name}</Text>
            </View>
            {date && (
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Date & heure:</Text>
                <Text style={styles.summaryValue}>{date} à {time}</Text>
              </View>
            )}
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Prix:</Text>
              <Text style={styles.summaryPrice}>{Number(selectedService.price).toFixed(2)} €</Text>
            </View>
          </View>
        )}

        {/* Confirm Button */}
        <TouchableOpacity
          style={[styles.confirmButton, !selectedService || !selectedProvider || !date || !time ? styles.confirmButtonDisabled : {}]}
          onPress={handleCreate}
          disabled={!selectedService || !selectedProvider || !date || !time}
        >
          <Text style={styles.confirmButtonText}>Confirmer la réservation</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, padding: 16 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 12 },
  serviceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  serviceCardSelected: { borderColor: '#e96f40', backgroundColor: '#fff7f1' },
  serviceCardContent: { flex: 1 },
  serviceTitle: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 4 },
  serviceDesc: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  servicePrice: { fontSize: 13, fontWeight: '700', color: '#e96f40' },
  providerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  providerCardSelected: { borderColor: '#e96f40', backgroundColor: '#fff7f1' },
  providerCardContent: { flex: 1 },
  providerName: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 4 },
  providerDistance: { fontSize: 12, color: '#6b7280' },
  checkmark: { fontSize: 20, color: '#10b981', fontWeight: '700' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 10,
    fontSize: 14,
    color: '#111',
  },
  notesInput: { height: 100, textAlignVertical: 'top' },
  emptyText: { color: '#6b7280', fontSize: 14, marginTop: 12 },
  summarySection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#e96f40',
  },
  summaryTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 12 },
  summaryItem: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 12, color: '#6b7280', fontWeight: '600' },
  summaryValue: { fontSize: 13, color: '#111', fontWeight: '600' },
  summaryPrice: { fontSize: 15, color: '#e96f40', fontWeight: '800' },
  confirmButton: {
    backgroundColor: '#e96f40',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  confirmButtonDisabled: { opacity: 0.5 },
  confirmButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
