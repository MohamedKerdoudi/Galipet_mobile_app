import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchSubscriptions, createSubscription } from '../services/api';

const plans = [
  { key: 'basic', title: 'Essentiel', price: 9.99, description: 'Accès de base aux services', features: ['Réservation', 'Messagerie'] },
  { key: 'premium', title: 'Premium', price: 19.99, description: 'Accès premium + priorité', features: ['Réservation', 'Messagerie', 'Support prioritaire'] },
];

export default function SubscriptionScreen() {
  const [subscriptions, setSubscriptions] = useState([]);
  const { token } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchSubscriptions(token).then((response) => setSubscriptions(response.data)).catch(() => setSubscriptions([]));
  }, [token]);

  const handleSubscribe = async (plan) => {
    try {
      const response = await createSubscription(token, { plan });
      setSubscriptions((current) => [response.data, ...current]);
      Alert.alert('Abonnement activé', `Plan ${plan} activé.`);
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de souscrire pour le moment.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Abonnements</Text>
      <Text style={styles.subtitle}>Choisissez votre plan et gérez vos accès premium.</Text>
      <FlatList
        data={plans}
        keyExtractor={(item) => item.key}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.planCard}>
            <Text style={styles.planTitle}>{item.title}</Text>
            <Text style={styles.planPrice}>{item.price.toFixed(2)} € / mois</Text>
            <Text style={styles.planDescription}>{item.description}</Text>
            <TouchableOpacity style={styles.planButton} onPress={() => handleSubscribe(item.key)}>
              <Text style={styles.planButtonText}>S'abonner</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <Text style={styles.sectionTitle}>Historique des abonnements</Text>
      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.subCard}>
            <Text style={styles.subTitle}>{item.plan}</Text>
            <Text style={styles.subText}>{new Date(item.starts_at).toLocaleDateString()} → {new Date(item.ends_at).toLocaleDateString()}</Text>
            <Text style={styles.subStatus}>{item.status}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucun abonnement activé.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', color: '#111', marginBottom: 8 },
  subtitle: { color: '#6b7280', marginBottom: 20 },
  planCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  planTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8, color: '#111' },
  planPrice: { fontSize: 16, fontWeight: '700', marginBottom: 8, color: '#e96f40' },
  planDescription: { color: '#6b7280', marginBottom: 16 },
  planButton: { backgroundColor: '#111827', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  planButtonText: { color: '#fff', fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 12, color: '#111' },
  subCard: { backgroundColor: '#fff', borderRadius: 24, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  subTitle: { fontSize: 16, fontWeight: '700', color: '#111' },
  subText: { color: '#6b7280', marginTop: 6 },
  subStatus: { color: '#111827', fontWeight: '700', marginTop: 8 },
  empty: { marginTop: 16, textAlign: 'center', color: '#6b7280' },
});