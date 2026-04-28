import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useUser } from '../components/UserContext';
import HeaderWithBack from '../components/HeaderWithBack';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
    navigation.replace('Welcome');
  };

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Profil"
        onBack={() => navigation.goBack()}
      />
      
      <View style={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user ? user.name.charAt(0).toUpperCase() : 'U'}</Text>
          </View>
          <Text style={styles.name}>{user ? user.name : 'Utilisateur'}</Text>
          <Text style={styles.role}>{user && user.role === 'professional' ? 'Professionnel' : 'Propriétaire d\'animal'}</Text>
          <Text style={styles.email}>{user ? user.email : 'email@example.com'}</Text>
        </View>

        <View style={styles.featureGrid}>
          <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('Notifications')}>
            <Text style={styles.featureIcon}>🔔</Text>
            <Text style={styles.featureTitle}>Notifications</Text>
            <Text style={styles.featureSubtitle}>Rappels et confirmations</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('Bookings')}>
            <Text style={styles.featureIcon}>📅</Text>
            <Text style={styles.featureTitle}>Réservations</Text>
            <Text style={styles.featureSubtitle}>Vos rendez-vous</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('History')}>
            <Text style={styles.featureIcon}>📋</Text>
            <Text style={styles.featureTitle}>Historique</Text>
            <Text style={styles.featureSubtitle}>Suivi des prestations</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('Marketplace')}>
            <Text style={styles.featureIcon}>🛒</Text>
            <Text style={styles.featureTitle}>Marketplace</Text>
            <Text style={styles.featureSubtitle}>Produits et services</Text>
          </TouchableOpacity>
          {user && user.role === 'professional' && (
            <>
              <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('Services')}>
                <Text style={styles.featureIcon}>💼</Text>
                <Text style={styles.featureTitle}>Services</Text>
                <Text style={styles.featureSubtitle}>Offres et créneaux</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('Schedule')}>
                <Text style={styles.featureIcon}>📆</Text>
                <Text style={styles.featureTitle}>Planning</Text>
                <Text style={styles.featureSubtitle}>Disponibilités</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {user && user.role === 'professional' ? (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>🎤 Gestion professionnelle</Text>
            <Text style={styles.panelText}>Créez des offres réservables, gérez vos créneaux et visualisez vos rendez-vous avec comptes-rendus vocaux disponibles.</Text>
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.panelTitle}>🏠 Espace propriétaire</Text>
            <Text style={styles.panelText}>Réservez des services, suivez l'historique des interventions et gérez vos animaux de compagnie.</Text>
          </View>
        )}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, padding: 16 },
  profileCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#e96f40', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', color: '#111' },
  role: { color: '#6b7280', marginTop: 4, fontSize: 13, fontWeight: '600' },
  email: { color: '#6b7280', marginTop: 4, fontSize: 12 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  featureTile: { width: '48%', backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  featureIcon: { fontSize: 28, marginBottom: 8 },
  featureTitle: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 4 },
  featureSubtitle: { color: '#6b7280', fontSize: 11, textAlign: 'center' },
  panel: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  panelTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  panelText: { color: '#6b7280', lineHeight: 20, fontSize: 13 },
  logoutButton: { backgroundColor: '#e96f40', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  logoutText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
