import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchNotifications } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const { token } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchNotifications(token)
      .then((response) => setNotifications(response.data))
      .catch(() => setNotifications([]));
  }, [token]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'booking':
        return '📅';
      case 'message':
        return '💬';
      case 'payment':
        return '💰';
      case 'reminder':
        return '⏰';
      default:
        return '🔔';
    }
  };

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Notifications"
        onBack={() => navigation.goBack()}
      />
      
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>{getNotificationIcon(item.type)}</Text>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardMessage}>{item.description}</Text>
                <Text style={styles.cardTime}>
                  {item.time ? new Date(item.time).toLocaleString('fr-FR') : new Date().toLocaleString('fr-FR')}
                </Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Aucune notification</Text>
            <Text style={styles.emptyStateSubtitle}>Vous serez notifié des confirmations de rendez-vous et des rappels.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardIcon: {
    fontSize: 28,
    marginRight: 12,
    marginTop: 4,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 4 },
  cardMessage: { color: '#6b7280', marginBottom: 8, fontSize: 13 },
  cardTime: { color: '#9ca3af', fontSize: 11, fontWeight: '600' },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyStateTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  emptyStateSubtitle: { fontSize: 13, color: '#6b7280', textAlign: 'center', paddingHorizontal: 20 },
});
