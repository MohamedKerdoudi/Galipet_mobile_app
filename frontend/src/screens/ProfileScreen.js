import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useUser } from '../components/UserContext';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useUser();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profil</Text>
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
          <Text style={styles.featureTitle}>Notifications</Text>
          <Text style={styles.featureSubtitle}>Rappels et confirmations</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('Marketplace')}>
          <Text style={styles.featureTitle}>Marketplace</Text>
          <Text style={styles.featureSubtitle}>Achetez et gérez vos achats</Text>
        </TouchableOpacity>
        {user && user.role === 'professional' && (
          <TouchableOpacity style={styles.featureTile} onPress={() => navigation.navigate('Services')}>
            <Text style={styles.featureTitle}>Services</Text>
            <Text style={styles.featureSubtitle}>Offres et créneaux</Text>
          </TouchableOpacity>
        )}
      </View>
      {user && user.role === 'professional' ? (
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Gestion professionnelle</Text>
          <Text style={styles.panelText}>Créez des offres réservables, gérez vos créneaux et visualisez vos rdv.</Text>
          <TouchableOpacity style={styles.voiceButton} onPress={() => navigation.navigate('Bookings')}>
            <Text style={styles.voiceButtonText}>Voir mes réservations</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.voiceButton, { marginTop: 8 }]} onPress={() => navigation.navigate('Services')}>
            <Text style={styles.voiceButtonText}>Gérer mes services</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Espace propriétaire</Text>
          <Text style={styles.panelText}>Réservez des services, suivez l'historique et gérez vos animaux.</Text>
        </View>
      )}
      <TouchableOpacity style={styles.logoutButton} onPress={() => { logout(); navigation.replace('Welcome'); }}>
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', color: '#111', marginBottom: 20 },
  profileCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, elevation: 3 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#e96f40', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800', color: '#111' },
  role: { color: '#6b7280', marginTop: 6 },
  email: { color: '#6b7280', marginTop: 6 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 24 },
  featureTile: { width: '48%', backgroundColor: '#fff', borderRadius: 24, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, elevation: 3 },
  featureTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  featureSubtitle: { color: '#6b7280', fontSize: 13 },
  panel: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginTop: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, elevation: 3 },
  panelTitle: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  panelText: { color: '#6b7280', lineHeight: 22 },
  voiceButton: { marginTop: 16, backgroundColor: '#111827', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  voiceButtonText: { color: '#fff', fontWeight: '700' },
  logoutButton: { backgroundColor: '#e96f40', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 24 },
  logoutText: { color: '#fff', fontWeight: '700' },
});
