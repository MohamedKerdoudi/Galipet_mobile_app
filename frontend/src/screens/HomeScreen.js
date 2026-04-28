import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchDashboard } from '../services/api';

export default function HomeScreen({ navigation }) {
  const { user, token } = useUser();
  const [dashboard, setDashboard] = useState({ upcoming: 0, completed: 0, messages: 0, revenue: 0 });

  useEffect(() => {
    if (!token) return;
    fetchDashboard(token)
      .then((response) => setDashboard(response.data))
      .catch(() => setDashboard({ upcoming: 0, completed: 0, messages: 0, revenue: 0 }));
  }, [token]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Bienvenue, {user?.name || 'Utilisateur'}</Text>
      </View>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{dashboard.upcoming}</Text>
          <Text style={styles.statLabel}>Réservations à venir</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{dashboard.completed}</Text>
          <Text style={styles.statLabel}>Réservations terminées</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{dashboard.messages}</Text>
          <Text style={styles.statLabel}>Messages</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{dashboard.revenue}€</Text>
          <Text style={styles.statLabel}>Revenus</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Marketplace')}>
          <Text style={styles.buttonText}>🛍️ Explorer les services</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Bookings')}>
          <Text style={styles.buttonText}>📅 Mes réservations</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonMap]} onPress={() => navigation.navigate('MapScreenWithHistory')}>
          <Text style={[styles.buttonText, styles.buttonMapText]}>📍 Historique & Carte</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Chat')}>
          <Text style={styles.buttonText}>💬 Messages</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.buttonText}>👤 Mon profil</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f2e9', padding: 20 },
  header: { marginBottom: 20 },
  welcome: { fontSize: 24, fontWeight: 'bold', color: '#111' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  stat: { width: '48%', backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 10, alignItems: 'center' },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: '#c24b1f' },
  statLabel: { fontSize: 14, color: '#666' },
  actions: {},
  button: { backgroundColor: '#c24b1f', padding: 15, borderRadius: 10, marginBottom: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  buttonMap: { backgroundColor: '#10B981', borderWidth: 2, borderColor: '#059669' },
  buttonMapText: { color: '#FFFFFF' }
});