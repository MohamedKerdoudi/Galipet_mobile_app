import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchServices, createService } from '../services/api';

export default function ServicesScreen() {
  const [services, setServices] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const { token, user } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchServices(token)
      .then((response) => setServices(response.data))
      .catch(() => setServices([]));
  }, [token]);

  const handleAddService = async () => {
    if (!title || !description || !price) {
      Alert.alert('Erreur', 'Remplissez tous les champs.');
      return;
    }

    try {
      const response = await createService(token, { title, description, price: Number(price), atHome: true, maxAnimals: 2 });
      setServices((current) => [response.data, ...current]);
      setTitle('');
      setDescription('');
      setPrice('');
      Alert.alert('Succès', 'Service ajouté.');
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de créer le service.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Services</Text>
      {user && user.role === 'professional' && (
        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Ajouter un service</Text>
          <TextInput style={styles.input} placeholder="Titre du service" value={title} onChangeText={setTitle} />
          <TextInput style={styles.input} placeholder="Description" value={description} onChangeText={setDescription} />
          <TextInput style={styles.input} placeholder="Prix (€)" keyboardType="numeric" value={price} onChangeText={setPrice} />
          <TouchableOpacity style={styles.button} onPress={handleAddService}>
            <Text style={styles.buttonText}>Créer le service</Text>
          </TouchableOpacity>
        </View>
      )}
      <Text style={styles.sectionTitle}>Offres disponibles</Text>
      <FlatList
        data={services}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.description}</Text>
            <Text style={styles.cardMeta}>{item.price.toFixed(2)} € • {item.atHome ? 'À domicile' : 'En cabinet'}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucun service pour le moment.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', marginBottom: 16, color: '#111' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, color: '#111' },
  form: { marginBottom: 24, backgroundColor: '#fff', borderRadius: 24, padding: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  input: { backgroundColor: '#f8fafc', borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  button: { backgroundColor: '#111827', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 18, borderRadius: 24, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 6 },
  cardSubtitle: { color: '#6b7280', marginBottom: 8 },
  cardMeta: { color: '#374151', fontSize: 14 },
  empty: { marginTop: 24, textAlign: 'center', color: '#6b7280' },
});