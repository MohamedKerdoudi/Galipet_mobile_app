import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, ScrollView } from 'react-native';

export default function WelcomeScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#f7f2e9" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoBadgeText}>gp</Text>
          </View>
          <Text style={styles.logo}>gali'pet</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.headerLink}>Se connecter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.headerButtonText}>Commencer →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Section */}
      <View style={styles.heroSection}>
        <Text style={styles.pill}>LE RÉSEAU DE CONFIANCE POUR ANIMAUX</Text>
        <Text style={styles.heroTitle}>Ton meilleur ami,{'\n'}en une seule appli !</Text>
        <Text style={styles.heroSubtitle}>Vétérinaires, garde, toilettage, éducation — les meilleurs professionnels réunis dans une expérience soignée et simplifiée.</Text>
        <View style={styles.heroButtons}>
          <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.primaryButtonText}>Créer mon compte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.secondaryButtonText}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsSection}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>6+</Text>
          <Text style={styles.statLabel}>univers couverts</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>1</Text>
          <Text style={styles.statLabel}>seule application</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>24/7</Text>
          <Text style={styles.statLabel}>accès à votre espace</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>100%</Text>
          <Text style={styles.statLabel}>pensé pour vous & eux</Text>
        </View>
      </View>

      {/* Services Section */}
      <View style={styles.servicesSection}>
        <Text style={styles.sectionSubtitle}>SERVICES</Text>
        <Text style={styles.sectionTitle}>Chaque besoin a sa solution</Text>
        <Text style={styles.sectionDescription}>Explorez, comparez, et passez à l'action quand vous êtes prêt.</Text>
        
        <View style={styles.serviceGrid}>
          <TouchableOpacity style={[styles.serviceCard, styles.largeCard]}>
            <Text style={styles.serviceOverlayText}>Santé{'\n'}Vétérinaires & urgences</Text>
          </TouchableOpacity>
          
          <View style={styles.rightColumn}>
            <TouchableOpacity style={styles.serviceCard}>
              <Text style={styles.serviceOverlayText}>Pet-sitting{'\n'}Garde & promenades</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.serviceCard}>
              <Text style={styles.serviceOverlayText}>Toilettage{'\n'}Beauté & bien-être</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* How It Works Section */}
      <View style={styles.howItWorksSection}>
        <Text style={styles.sectionSubtitle}>COMMENT ÇA MARCHE</Text>
        <Text style={styles.sectionTitle}>Simple par design</Text>
        
        <View style={styles.stepsGrid}>
          <View style={styles.stepCard}>
            <Text style={styles.stepNumber}>01</Text>
            <Text style={styles.stepTitle}>Explorer</Text>
            <Text style={styles.stepDescription}>Parcourez les univers — santé, garde, toilettage, éducation — en un seul endroit.</Text>
          </View>
          
          <View style={styles.stepCard}>
            <Text style={styles.stepNumber}>02</Text>
            <Text style={styles.stepTitle}>Faire confiance</Text>
            <Text style={styles.stepDescription}>Des professionnels identifiés, des fiches claires, un réseau pensé pour la qualité.</Text>
          </View>
          
          <View style={styles.stepCard}>
            <Text style={styles.stepNumber}>03</Text>
            <Text style={styles.stepTitle}>Agir simplement</Text>
            <Text style={styles.stepDescription}>Connectez-vous, comparez, réservez. Pas d'onglets en pagaille, pas de temps perdu.</Text>
          </View>
        </View>
      </View>

      {/* Why Section */}
      <View style={styles.whySection}>
        <View style={styles.whyContent}>
          <Text style={styles.whySubtitle}>POURQUOI GALI'PET</Text>
          <Text style={styles.whyTitle}>Prendre soin d'un animal ne{'\n'}devrait pas être compliqué.</Text>
          <Text style={styles.whyDescription}>Qui appeler en urgence ? À qui confier une garde ? Comment garder le fil entre deux rendez-vous ? Gali'Pet relie ces moments en une expérience cohérente — pour vous comme pour les pros qui vous accompagnent.</Text>
          
          <View style={styles.checkList}>
            <View style={styles.checkItem}>
              <Text style={styles.checkMark}>✓</Text>
              <Text style={styles.checkText}>Professionnels vérifiés et fiches détaillées</Text>
            </View>
            <View style={styles.checkItem}>
              <Text style={styles.checkMark}>✓</Text>
              <Text style={styles.checkText}>Réservation et suivi depuis un seul tableau de bord</Text>
            </View>
            <View style={styles.checkItem}>
              <Text style={styles.checkMark}>✓</Text>
              <Text style={styles.checkText}>Rapide pour les propriétaires, pratique pour les pros</Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.ctaButton} onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.ctaButtonText}>Rejoindre Gali'Pet →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Testimonial Section */}
      <View style={styles.testimonialSection}>
        <Text style={styles.testimonialText}>" J'avais besoin d'un endroit de confiance pour mon animal — pas d'une liste interminable d'annonces. Gali'Pet, c'est exactement ça. "</Text>
        <View style={styles.testimonialAuthor}>
          <Text style={styles.stars}>★★★★★</Text>
          <Text style={styles.authorText}>— Propriétaire, Île-de-France</Text>
        </View>
      </View>

      {/* Choice Section */}
      <View style={styles.choiceSection}>
        <Text style={styles.choiceTitle}>Propriétaire ou professionnel ?</Text>
        <Text style={styles.choiceSubtitle}>Deux portes d'entrée, une même plateforme.</Text>
        
        <View style={styles.choiceGrid}>
          <View style={styles.choiceCard}>
            <Text style={styles.choiceIcon}>🐾</Text>
            <Text style={styles.choiceCardTitle}>Je suis propriétaire</Text>
            <Text style={styles.choiceCardDescription}>Explorez les univers, trouvez le bon pro, réservez en confiance. Gratuit et sans engagement.</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.choiceLink}>Se connecter →</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.choiceLink}>S'inscrire →</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.choiceCard}>
            <Text style={styles.choiceIcon}>🛡️</Text>
            <Text style={styles.choiceCardTitle}>Je suis professionnel</Text>
            <Text style={styles.choiceCardDescription}>Rejoignez le réseau, créez votre profil, gagnez en visibilité auprès de propriétaires exigeants.</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.choiceLink}>Se connecter →</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.choiceLink}>S'inscrire →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerLogo}>gali'pet</Text>
        <Text style={styles.footerTagline}>Rejoignez l'expérience.</Text>
        <View style={styles.footerButtons}>
          <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.footerButtonText}>Créer mon compte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerButtonSecondary} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerButtonSecondaryText}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f2e9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16, backgroundColor: '#f7f2e9' },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  logoBadge: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fde4d5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  logoBadgeText: { color: '#c24b1f', fontWeight: '800', fontSize: 14, textTransform: 'uppercase' },
  logo: { fontSize: 22, color: '#c24b1f', fontWeight: '800', textTransform: 'lowercase' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerLink: { color: '#111', fontWeight: '700', fontSize: 14 },
  headerButton: { backgroundColor: '#111', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999 },
  headerButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  heroSection: { paddingHorizontal: 24, paddingVertical: 32, alignItems: 'center' },
  pill: { alignSelf: 'center', backgroundColor: '#fde8dd', color: '#c24b1f', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, fontSize: 11, marginBottom: 26, fontWeight: '700', letterSpacing: 0.5 },
  heroTitle: { fontSize: 48, fontWeight: '900', color: '#111', textAlign: 'center', lineHeight: 56, marginBottom: 20 },
  heroSubtitle: { fontSize: 16, lineHeight: 26, color: '#5f5f5f', textAlign: 'center', marginBottom: 32, maxWidth: '95%' },
  heroButtons: { flexDirection: 'row', gap: 14, justifyContent: 'center' },
  primaryButton: { backgroundColor: '#111', paddingVertical: 16, paddingHorizontal: 24, borderRadius: 999 },
  primaryButtonText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  secondaryButton: { backgroundColor: '#fff', paddingVertical: 16, paddingHorizontal: 24, borderRadius: 999, borderWidth: 1, borderColor: '#e2e8f0' },
  secondaryButtonText: { color: '#111', fontWeight: '800', fontSize: 15 },
  statsSection: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', paddingHorizontal: 24, marginBottom: 40, backgroundColor: '#fff', paddingVertical: 24, marginHorizontal: 24, borderRadius: 24 },
  statItem: { alignItems: 'center', marginVertical: 8, width: '48%' },
  statNumber: { fontSize: 32, fontWeight: '800', color: '#111' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  servicesSection: { paddingHorizontal: 24, marginBottom: 40 },
  sectionSubtitle: { color: '#c24b1f', fontSize: 12, letterSpacing: 1.5, marginBottom: 12, fontWeight: '700', textTransform: 'uppercase' },
  sectionTitle: { fontSize: 32, fontWeight: '900', color: '#111', marginBottom: 12 },
  sectionDescription: { fontSize: 16, lineHeight: 26, color: '#5f5f5f', marginBottom: 28 },
  serviceGrid: { flexDirection: 'row', gap: 16, height: 280 },
  largeCard: { flex: 1.2 },
  rightColumn: { flex: 1, gap: 16 },
  serviceCard: { backgroundColor: '#ddd', borderRadius: 24, overflow: 'hidden', justifyContent: 'flex-end', padding: 16 },
  serviceOverlayText: { fontSize: 18, fontWeight: '800', color: '#fff', lineHeight: 24 },
  howItWorksSection: { paddingHorizontal: 24, marginBottom: 40, backgroundColor: '#fff', padding: 24, marginHorizontal: 24, borderRadius: 24 },
  stepsGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  stepCard: { flex: 1, alignItems: 'center' },
  stepNumber: { fontSize: 32, fontWeight: '800', color: '#ddd', marginBottom: 12 },
  stepTitle: { fontSize: 16, fontWeight: '800', color: '#111', marginBottom: 10, textAlign: 'center' },
  stepDescription: { fontSize: 13, color: '#666', lineHeight: 20, textAlign: 'center' },
  whySection: { paddingHorizontal: 24, marginBottom: 40 },
  whyContent: { paddingRight: 24 },
  whySubtitle: { color: '#c24b1f', fontSize: 11, letterSpacing: 1.5, marginBottom: 12, fontWeight: '700', textTransform: 'uppercase' },
  whyTitle: { fontSize: 32, fontWeight: '900', color: '#111', marginBottom: 16, lineHeight: 40 },
  whyDescription: { fontSize: 14, lineHeight: 24, color: '#666', marginBottom: 20 },
  checkList: { marginBottom: 24 },
  checkItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  checkMark: { color: '#22c55e', fontWeight: '800', marginRight: 12, fontSize: 16 },
  checkText: { fontSize: 14, color: '#111', flex: 1 },
  ctaButton: { backgroundColor: '#111', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 999, alignSelf: 'flex-start' },
  ctaButtonText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  testimonialSection: { backgroundColor: '#1a1a1a', paddingHorizontal: 24, paddingVertical: 40, alignItems: 'center' },
  testimonialText: { fontSize: 28, fontWeight: '900', color: '#fff', textAlign: 'center', marginBottom: 24, lineHeight: 36 },
  testimonialAuthor: { alignItems: 'center' },
  stars: { fontSize: 20, marginBottom: 8 },
  authorText: { fontSize: 14, color: '#999' },
  choiceSection: { paddingHorizontal: 24, paddingVertical: 40, alignItems: 'center' },
  choiceTitle: { fontSize: 32, fontWeight: '900', color: '#111', marginBottom: 8, textAlign: 'center' },
  choiceSubtitle: { fontSize: 16, color: '#666', marginBottom: 28, textAlign: 'center' },
  choiceGrid: { width: '100%' },
  choiceCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16 },
  choiceIcon: { fontSize: 32, marginBottom: 12 },
  choiceCardTitle: { fontSize: 18, fontWeight: '800', color: '#111', marginBottom: 10, textAlign: 'center' },
  choiceCardDescription: { fontSize: 13, color: '#666', lineHeight: 20, textAlign: 'center', marginBottom: 16 },
  choiceLink: { color: '#c24b1f', fontWeight: '800', fontSize: 13, marginBottom: 8 },
  footer: { backgroundColor: '#1a1a1a', paddingHorizontal: 24, paddingVertical: 40, alignItems: 'center' },
  footerLogo: { fontSize: 28, fontStyle: 'italic', color: '#fff', fontWeight: '600', marginBottom: 8 },
  footerTagline: { fontSize: 16, color: '#fff', marginBottom: 24 },
  footerButtons: { flexDirection: 'row', gap: 12 },
  footerButton: { backgroundColor: '#fff', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 999 },
  footerButtonText: { color: '#111', fontWeight: '800', fontSize: 14 },
  footerButtonSecondary: { borderWidth: 1, borderColor: '#666', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 999 },
  footerButtonSecondaryText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
