import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchNotifications } from '../services/api';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState([]);
  const { token } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchNotifications(token)
      .then((response) => setNotifications(response.data))
      .catch(() => setNotifications([]));
  }, [token]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notifications</Text>
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMessage}>{item.description}</Text>
            <Text style={styles.cardTime}>{item.time}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucune notification pour le moment.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', marginBottom: 16, color: '#111' },
  card: { backgroundColor: '#fff', padding: 18, borderRadius: 24, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  cardMessage: { color: '#6b7280', marginBottom: 8 },
  cardTime: { color: '#9ca3af', fontSize: 12 },
  empty: { marginTop: 24, textAlign: 'center', color: '#6b7280' },
});