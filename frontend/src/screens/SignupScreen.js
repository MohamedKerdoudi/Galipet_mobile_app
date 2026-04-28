import React, { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { signup } from '../services/api';

export default function SignupScreen({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [siret, setSiret] = useState('');
  const [activityTypes, setActivityTypes] = useState([]);
  const [logoFile, setLogoFile] = useState('Aucun fichier choisi');
  const [proofFile, setProofFile] = useState('Aucun fichier choisi');
  const [serviceSummary, setServiceSummary] = useState('');
  const [professionalInfo, setProfessionalInfo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [role, setRole] = useState('owner');
  const [loading, setLoading] = useState(false);

  const toggleActivityType = (type) => {
    setActivityTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type]
    );
  };

  const handleSignup = async () => {
    if (!acceptTerms) {
      return Alert.alert('Erreur', 'Veuillez accepter les conditions générales d’utilisation.');
    }
    if (password !== confirmPassword) {
      return Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
    }
    setLoading(true);
    try {
      await signup(`${firstName} ${lastName}`.trim(), email, password, role);
      Alert.alert('Succès', 'Votre compte est créé. Vous pouvez vous connecter.');
      navigation.navigate('Login');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de créer le compte. Vérifiez vos informations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Text style={styles.screenTitle}>Inscription</Text>

      <View style={styles.roleSelectCard}>
        <Text style={styles.sectionTitle}>Vous êtes :</Text>
        <View style={styles.roleOptions}>
          <TouchableOpacity
            style={[styles.roleOption, role === 'owner' && styles.roleOptionActive]}
            onPress={() => setRole('owner')}
          >
            <Text style={[styles.roleIcon, role === 'owner' && styles.roleIconActive]}>🐾</Text>
            <Text style={[styles.roleOptionTitle, role === 'owner' && styles.roleOptionTitleActive]}>Propriétaire</Text>
            <Text style={styles.roleOptionSubtitle}>J'ai un animal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleOption, role === 'professional' && styles.roleOptionActive]}
            onPress={() => setRole('professional')}
          >
            <Text style={[styles.roleIcon, role === 'professional' && styles.roleIconActive]}>💼</Text>
            <Text style={[styles.roleOptionTitle, role === 'professional' && styles.roleOptionTitleActive]}>Prestataire</Text>
            <Text style={styles.roleOptionSubtitle}>Je propose un service</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <View style={[styles.cardHeader, { backgroundColor: '#c04b18' }]}>

          <Text style={styles.cardHeaderIcon}>👤</Text>
          <Text style={styles.cardHeaderTitle}>{role === 'owner' ? 'Informations Personnelles' : 'Personne de Contact'}</Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.label}>Prénom *</Text>
          <TextInput style={styles.input} placeholder="Jean" value={firstName} onChangeText={setFirstName} />
          <Text style={styles.label}>Nom *</Text>
          <TextInput style={styles.input} placeholder="Dupont" value={lastName} onChangeText={setLastName} />
          <Text style={styles.label}>Date de Naissance *</Text>
          <TextInput style={styles.input} placeholder="JJ/MM/AAAA" value={birthDate} onChangeText={setBirthDate} />
          {role === 'owner' ? (
            <>
              <Text style={styles.label}>Photo de Profil</Text>
              <TouchableOpacity style={styles.fileButton}>
                <Text style={styles.fileButtonText}>Choisir un fichier</Text>
                <Text style={styles.filePlaceholder}>Aucun fichier choisi</Text>
              </TouchableOpacity>
              <Text style={styles.hint}>Recommandé pour une meilleure expérience</Text>
            </>
          ) : (
            <>
              <Text style={styles.label}>Rôle *</Text>
              <TextInput style={styles.input} placeholder="Responsable" value="Responsable" editable={false} />
            </>
          )}
        </View>
      </View>

      {role === 'professional' && (
        <View style={styles.card}>
          <View style={[styles.cardHeader, { backgroundColor: '#c04b18' }]}> 
            <Text style={styles.cardHeaderIcon}>🏢</Text>
            <Text style={styles.cardHeaderTitle}>Informations sur l'Entreprise</Text>
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.label}>Nom de l'Entreprise *</Text>
            <TextInput style={styles.input} placeholder="Le nom de votre entreprise" value={companyName} onChangeText={setCompanyName} />
            <Text style={styles.label}>Type d'activité *</Text>
            <View style={styles.activityGrid}>
              {['Santé', 'Toilettage', 'Pet-sitting', 'Éducation'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.activityType, activityTypes.includes(type) && styles.activityTypeActive]}
                  onPress={() => toggleActivityType(type)}
                >
                  <Text style={[styles.activityText, activityTypes.includes(type) && styles.activityTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Numéro SIRET</Text>
            <Text style={styles.subLabel}>Permet d'obtenir le tag « Profil vérifié »</Text>
            <TextInput style={styles.input} placeholder="123 456 789 00012" value={siret} onChangeText={setSiret} />
            <Text style={styles.label}>Logo/Photo de Profil</Text>
            <TouchableOpacity style={styles.uploadButton}>
              <Text style={styles.uploadText}>Ajouter un logo ou une photo</Text>
              <Text style={styles.filePlaceholder}>{logoFile}</Text>
            </TouchableOpacity>
            <Text style={styles.hint}>Recommandé pour une meilleure visibilité</Text>
          </View>
        </View>
      )}

      {role === 'professional' && (
        <View style={styles.card}>
          <View style={[styles.cardHeader, { backgroundColor: '#d4a75a' }]}> 
            <Text style={styles.cardHeaderIcon}>📄</Text>
            <Text style={styles.cardHeaderTitle}>Activité Professionnelle</Text>
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.label}>Justificatif ou preuve d'activité</Text>
            <Text style={styles.subLabel}>Permet d'obtenir le tag « Profil vérifié »</Text>
            <TouchableOpacity style={styles.uploadButton}>
              <Text style={styles.uploadText}>Ajouter un certificat ou diplôme</Text>
              <Text style={styles.filePlaceholder}>{proofFile}</Text>
            </TouchableOpacity>
            <Text style={styles.label}>Description courte</Text>
            <TextInput
              style={styles.input}
              placeholder="Décrivez brièvement vos services (max 250 car.)"
              value={serviceSummary}
              onChangeText={setServiceSummary}
            />
            <Text style={styles.label}>Informations complémentaires</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="Décrivez vos services, spécialisations, etc."
              value={professionalInfo}
              onChangeText={setProfessionalInfo}
              multiline
              numberOfLines={4}
            />
          </View>
        </View>
      )}

      <View style={styles.card}>
        <View style={[styles.cardHeader, { backgroundColor: '#f08b4b' }]}>

          <Text style={styles.cardHeaderIcon}>✉️</Text>
          <Text style={styles.cardHeaderTitle}>Coordonnées</Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.label}>Email *</Text>
          <TextInput style={styles.input} placeholder="votre@email.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
          <Text style={styles.label}>Téléphone *</Text>
          <TextInput style={styles.input} placeholder="+33 6 12 34 56 78" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
          <Text style={styles.label}>Adresse postale *</Text>
          <TextInput style={styles.input} placeholder="Rechercher une adresse..." value={address} onChangeText={setAddress} />
        </View>
      </View>

      {role === 'owner' && (
        <View style={styles.card}>
          <View style={[styles.cardHeader, { backgroundColor: '#25603b' }]}>
            <Text style={styles.cardHeaderIcon}>🐾</Text>
            <Text style={styles.cardHeaderTitle}>Vos Animaux</Text>
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.infoBox}>
              L'inscription complète de votre/vos animal(aux) se fera après la création du compte dans la section « Mon Animal ».
            </Text>
            <Text style={styles.infoBox}>Préparez le carnet de santé de votre animal que vous pourrez télécharger sur le site après inscription.</Text>
          </View>
        </View>
      )}

      <View style={styles.card}> 
        <View style={[styles.cardHeader, { backgroundColor: '#d4a75a' }]}>
          <Text style={styles.cardHeaderIcon}>🔒</Text>
          <Text style={styles.cardHeaderTitle}>Sécurité</Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.label}>Mot de passe *</Text>
          <TextInput style={styles.input} placeholder="Au moins 8 caractères" secureTextEntry value={password} onChangeText={setPassword} />
          <Text style={styles.label}>Confirmer le mot de passe *</Text>
          <TextInput style={styles.input} placeholder="Retapez votre mot de passe" secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} />
          <TouchableOpacity style={styles.termsRow} onPress={() => setAcceptTerms(!acceptTerms)}>
            <View style={[styles.checkbox, acceptTerms && styles.checkboxChecked]}>
              {acceptTerms && <Text style={styles.checkboxMark}>✓</Text>}
            </View>
            <Text style={styles.termsText}>J'accepte les <Text style={styles.link}>conditions générales d'utilisation</Text></Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSignup} disabled={loading}>
        <Text style={styles.submitText}>{loading ? 'Inscription...' : 'Inscription'}</Text>
      </TouchableOpacity>

      <View style={styles.bottomRow}>
        <Text style={styles.bottomLabel}>Déjà inscrit ?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>Se connecter</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f6f0e6' },
  pageContent: { padding: 20, paddingBottom: 40 },
  screenTitle: { fontSize: 24, fontWeight: '800', color: '#1f2937', marginBottom: 20 },
  roleSelectCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: '#f3e7dc' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: '#1f2937' },
  roleOptions: { flexDirection: 'row', justifyContent: 'space-between' },
  roleOption: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 24, paddingVertical: 24, paddingHorizontal: 16, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: '#e2e8f0' },
  roleOptionActive: { backgroundColor: '#f97316', borderColor: '#f97316' },
  roleIcon: { fontSize: 28, marginBottom: 12, color: '#f97316' },
  roleIconActive: { color: '#fff' },
  roleOptionTitle: { fontSize: 16, fontWeight: '800', color: '#1f2937', marginBottom: 6 },
  roleOptionTitleActive: { color: '#fff' },
  roleOptionSubtitle: { color: '#64748b', textAlign: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 24, marginBottom: 18, overflow: 'hidden', borderWidth: 1, borderColor: '#f3e7dc' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 18, paddingBottom: 16 },
  cardHeaderIcon: { marginRight: 12, fontSize: 20 },
  cardHeaderTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  cardBody: { padding: 18, paddingTop: 14 },
  label: { color: '#334155', fontWeight: '700', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#f8fafc', borderRadius: 18, borderWidth: 1, borderColor: '#e2e8f0', paddingHorizontal: 16, paddingVertical: 14, color: '#111' },
  fileButton: { backgroundColor: '#f8fafc', borderRadius: 18, borderWidth: 1, borderColor: '#e2e8f0', padding: 16, marginTop: 8 },
  fileButtonText: { color: '#334155', fontWeight: '700' },
  filePlaceholder: { color: '#94a3b8', marginTop: 8 },
  hint: { color: '#64748b', marginTop: 8 },
  infoBox: { backgroundColor: '#f1f5f9', borderRadius: 18, borderWidth: 1, borderColor: '#c7d2fe', color: '#0f172a', padding: 16, marginBottom: 12, lineHeight: 20 },
  termsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  checkbox: { width: 24, height: 24, borderRadius: 8, borderWidth: 1, borderColor: '#cbd5e1', marginRight: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  checkboxChecked: { backgroundColor: '#111827', borderColor: '#111827' },
  checkboxMark: { color: '#fff', fontWeight: '700' },
  termsText: { color: '#334155', flex: 1, flexWrap: 'wrap' },
  activityGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 10 },
  activityType: { width: '48%', borderRadius: 18, borderWidth: 1, borderColor: '#e2e8f0', paddingVertical: 14, paddingHorizontal: 12, marginBottom: 10, backgroundColor: '#f8fafc' },
  activityTypeActive: { backgroundColor: '#f97316', borderColor: '#f97316' },
  activityText: { color: '#334155', textAlign: 'center' },
  activityTextActive: { color: '#fff' },
  uploadButton: { backgroundColor: '#f8fafc', borderRadius: 18, borderWidth: 1, borderColor: '#d1d5db', padding: 16, marginTop: 8 },
  uploadText: { color: '#334155', fontWeight: '700', textAlign: 'center' },
  subLabel: { color: '#64748b', marginTop: 4, marginBottom: 8 },
  multilineInput: { minHeight: 110, textAlignVertical: 'top' },
  submitButton: { backgroundColor: '#f7a365', paddingVertical: 18, borderRadius: 22, alignItems: 'center', marginTop: 14, shadowColor: '#f7a365', shadowOpacity: 0.25, shadowRadius: 20, elevation: 4 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  bottomRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  bottomLabel: { color: '#64748b', marginRight: 6 },
  link: { color: '#f97316', fontWeight: '700' },
});
