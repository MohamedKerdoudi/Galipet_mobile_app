import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchSubscriptions, createSubscription } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

const plans = [
  { key: 'basic', title: 'Essentiel', price: 9.99, description: 'Accès de base aux services', color: '#dbeafe', features: ['📅 Réservation', '💬 Messagerie', '📱 Support standard'] },
  { key: 'premium', title: 'Premium', price: 19.99, description: 'Accès premium + priorité', color: '#d1fae5', features: ['📅 Réservation', '💬 Messagerie', '⭐ Support prioritaire', '🎁 Réductions'] },
  { key: 'pro', title: 'Pro', price: 49.99, description: 'Forfait complet pour professionnels', color: '#fef3c7', features: ['✓ Tous les services', '✓ Gestion avancée', '✓ Analytics complets', '✓ Support 24/7'] },
];

export default function SubscriptionScreen({ navigation }) {
  const [subscriptions, setSubscriptions] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const { token } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchSubscriptions(token).then((response) => {
      setSubscriptions(response.data);
      if (response.data.length > 0) {
        setCurrentPlan(response.data[0].plan);
      }
    }).catch(() => setSubscriptions([]));
  }, [token]);

  const handleSubscribe = async (plan) => {
    if (currentPlan === plan) {
      Alert.alert('Info', `Vous êtes déjà abonné au plan ${plan}.`);
      return;
    }
    try {
      const response = await createSubscription(token, { plan });
      setSubscriptions((current) => [response.data, ...current]);
      setCurrentPlan(plan);
      Alert.alert('Succès', `Vous êtes maintenant abonné au plan ${plan}.`);
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de souscrire pour le moment.');
    }
  };

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Abonnements"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.content}>
        <Text style={styles.subtitle}>Choisissez votre plan et déverrouillez plus de fonctionnalités.</Text>

        {/* Plans */}
        <FlatList
          scrollEnabled={false}
          data={plans}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{ marginBottom: 20 }}
          renderItem={({ item }) => {
            const isCurrentPlan = currentPlan === item.key;
            return (
              <View style={[styles.planCard, { backgroundColor: item.color }]}>
                <View style={styles.planHeader}>
                  <Text style={styles.planTitle}>{item.title}</Text>
                  {isCurrentPlan && <Text style={styles.currentBadge}>Actuel</Text>}
                </View>
                <Text style={styles.planPrice}>{item.price.toFixed(2)} € / mois</Text>
                <Text style={styles.planDescription}>{item.description}</Text>

                <View style={styles.featuresList}>
                  {item.features.map((feature, idx) => (
                    <Text key={idx} style={styles.featureItem}>{feature}</Text>
                  ))}
                </View>

                <TouchableOpacity
                  style={[styles.planButton, isCurrentPlan && styles.planButtonActive]}
                  onPress={() => handleSubscribe(item.key)}
                >
                  <Text style={[styles.planButtonText, isCurrentPlan && styles.planButtonTextActive]}>
                    {isCurrentPlan ? '✓ Abonné' : 'S\'abonner'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />

        {/* Subscription History */}
        {subscriptions.length > 0 && (
          <>
            <Text style={styles.historyTitle}>Historique des abonnements</Text>
            <FlatList
              scrollEnabled={false}
              data={subscriptions}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={{ paddingBottom: 24 }}
              renderItem={({ item }) => (
                <View style={styles.subCard}>
                  <View style={styles.subHeader}>
                    <Text style={styles.subTitle}>{item.plan.toUpperCase()}</Text>
                    <Text style={[styles.subStatusBadge, item.status === 'active' ? styles.subStatusActive : styles.subStatusInactive]}>
                      {item.status === 'active' ? '✓ Actif' : 'Expiré'}
                    </Text>
                  </View>
                  <Text style={styles.subDates}>
                    {new Date(item.starts_at).toLocaleDateString('fr-FR')} → {new Date(item.ends_at).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
              )}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, padding: 16 },
  subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 20, fontWeight: '500' },
  planCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  planTitle: { fontSize: 18, fontWeight: '800', color: '#111' },
  currentBadge: { fontSize: 11, fontWeight: '700', color: '#10b981', backgroundColor: '#d1fae5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  planPrice: { fontSize: 24, fontWeight: '800', color: '#e96f40', marginBottom: 4 },
  planDescription: { fontSize: 13, color: '#6b7280', marginBottom: 14 },
  featuresList: { marginBottom: 16 },
  featureItem: { fontSize: 12, color: '#374151', marginBottom: 6, fontWeight: '500' },
  planButton: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  planButtonActive: { backgroundColor: '#10b981' },
  planButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  planButtonTextActive: { color: '#fff' },
  historyTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 12, marginTop: 8 },
  subCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  subTitle: { fontSize: 14, fontWeight: '700', color: '#111' },
  subStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 10,
    fontWeight: '700',
  },
  subStatusActive: { backgroundColor: '#d1fae5', color: '#065f46' },
  subStatusInactive: { backgroundColor: '#fee2e2', color: '#991b1b' },
  subDates: { fontSize: 12, color: '#6b7280' },
});
