import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, ScrollView } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchServices, createService } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function ServicesScreen({ navigation }) {
  const [services, setServices] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [expandedId, setExpandedId] = useState(null);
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
      const response = await createService(token, {
        title,
        description,
        price: Number(price),
        atHome: true,
        maxAnimals: 2
      });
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
      <HeaderWithBack
        title="Services"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.content}>
        {user && user.role === 'professional' && (
          <View style={styles.form}>
            <Text style={styles.sectionTitle}>Ajouter un service</Text>
            <TextInput
              style={styles.input}
              placeholder="Titre du service"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Description détaillée"
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <TextInput
              style={styles.input}
              placeholder="Prix (€)"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
            <TouchableOpacity style={styles.button} onPress={handleAddService}>
              <Text style={styles.buttonText}>Créer le service</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.sectionTitle}>Offres disponibles</Text>
        {services.length > 0 ? (
          <FlatList
            scrollEnabled={false}
            data={services}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardPrice}>{Number(item.price).toFixed(2)} €</Text>
                  </View>
                  <Text style={styles.cardIcon}>{expandedId === item.id ? '▼' : '▶'}</Text>
                </View>

                {expandedId === item.id && (
                  <View style={styles.expandedContent}>
                    <Text style={styles.detailLabel}>Description:</Text>
                    <Text style={styles.detailValue}>{item.description}</Text>

                    <Text style={styles.detailLabel}>Localisation:</Text>
                    <Text style={styles.detailValue}>{item.atHome ? 'À domicile' : 'En cabinet'}</Text>

                    <Text style={styles.detailLabel}>Animaux maximum:</Text>
                    <Text style={styles.detailValue}>{item.maxAnimals} animal(aux)</Text>

                    {user?.role === 'professional' && (
                      <TouchableOpacity style={styles.editButton}>
                        <Text style={styles.editButtonText}>✏️ Modifier</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Aucun service</Text>
            <Text style={styles.emptyStateSubtitle}>Créez votre premier service pour commencer.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12, color: '#111' },
  form: {
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    fontSize: 14,
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 4 },
  cardPrice: { fontSize: 16, fontWeight: '800', color: '#e96f40' },
  cardIcon: { fontSize: 14, color: '#6b7280' },
  expandedContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  detailLabel: { fontSize: 11, color: '#6b7280', fontWeight: '700', marginTop: 8, marginBottom: 2 },
  detailValue: { fontSize: 13, color: '#111' },
  editButton: {
    marginTop: 12,
    backgroundColor: '#dbeafe',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: { color: '#1e40af', fontWeight: '700', fontSize: 12 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  emptyStateSubtitle: { fontSize: 13, color: '#6b7280' },
});
