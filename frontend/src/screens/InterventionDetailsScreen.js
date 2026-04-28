import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchBookingDetails, addBookingReport } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function InterventionDetailsScreen({ route, navigation }) {
  const { bookingId } = route.params;
  const { token, user } = useUser();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportText, setReportText] = useState('');
  const [isEditingReport, setIsEditingReport] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    loadBookingDetails();
  }, [bookingId, token]);

  const loadBookingDetails = async () => {
    try {
      setLoading(true);
      const response = await fetchBookingDetails(token, bookingId);
      setBooking(response.data);
      setReportText(response.data.report || '');
    } catch (error) {
      console.error('Error loading booking details:', error);
      Alert.alert('Erreur', 'Impossible de charger les détails du rendez-vous');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!reportText.trim()) {
      Alert.alert('Erreur', 'Le rapport ne peut pas être vide');
      return;
    }

    try {
      setSubmittingReport(true);
      await addBookingReport(token, bookingId, reportText);
      setBooking({ ...booking, report: reportText });
      setIsEditingReport(false);
      Alert.alert('Succès', 'Rapport enregistré avec succès');
    } catch (error) {
      console.error('Error saving report:', error);
      Alert.alert('Erreur', 'Impossible d\'enregistrer le rapport');
    } finally {
      setSubmittingReport(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'Non spécifié';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const isProvider = user?.role === 'professional' || user?.role === 'provider';

  if (loading) {
    return (
      <View style={styles.container}>
        <HeaderWithBack navigation={navigation} title="Détails d'Intervention" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EF4444" />
          <Text style={styles.loadingText}>Chargement des informations...</Text>
        </View>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.container}>
        <HeaderWithBack navigation={navigation} title="Détails d'Intervention" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Impossible de charger les détails du rendez-vous</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadBookingDetails}
          >
            <Text style={styles.retryButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderWithBack navigation={navigation} title="Détails d'Intervention" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Titre et statut */}
        <View style={styles.headerSection}>
          <View>
            <Text style={styles.titleText}>{booking.title}</Text>
            <Text style={styles.subtitleText}>{booking.provider}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) + '20' }]}>
            <Text style={[styles.statusBadgeText, { color: getStatusColor(booking.status) }]}>
              {booking.status}
            </Text>
          </View>
        </View>

        {/* Section Prestataire */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👨‍💼 Informations Prestataire</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nom:</Text>
              <Text style={styles.infoValue}>{booking.provider_name || 'Non spécifié'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={styles.infoValue}>{booking.provider_contact?.email || 'Non disponible'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Téléphone:</Text>
              <Text style={styles.infoValue}>{booking.provider_contact?.phone || 'Non disponible'}</Text>
            </View>
          </View>
        </View>

        {/* Section Client */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👤 Informations Client</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nom:</Text>
              <Text style={styles.infoValue}>{booking.owner_name || 'Non spécifié'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={styles.infoValue}>{booking.owner_contact?.email || 'Non disponible'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Téléphone:</Text>
              <Text style={styles.infoValue}>{booking.owner_contact?.phone || 'Non disponible'}</Text>
            </View>
          </View>
        </View>

        {/* Section Localisation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Localisation du Service</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Adresse:</Text>
              <Text style={styles.infoValue}>{booking.location?.address || 'Non disponible'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Latitude:</Text>
              <Text style={styles.infoValue}>{booking.location?.latitude?.toFixed(6) || 'N/A'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Longitude:</Text>
              <Text style={styles.infoValue}>{booking.location?.longitude?.toFixed(6) || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Section Chronologie */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Chronologie de l'Intervention</Text>
          <View style={styles.timelineContainer}>
            <View style={styles.timelineItem}>
              <View style={styles.timelineMarker}>
                <Text style={styles.timelineMarkerText}>📅</Text>
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineLabel}>Rendez-vous prévu</Text>
                <Text style={styles.timelineValue}>{formatDate(booking.date)}</Text>
              </View>
            </View>

            <View style={styles.timelineConnector} />

            <View style={styles.timelineItem}>
              <View style={styles.timelineMarker}>
                <Text style={styles.timelineMarkerText}>✅</Text>
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineLabel}>Intervention complétée</Text>
                <Text style={styles.timelineValue}>{formatDate(booking.completion_time)}</Text>
              </View>
            </View>

            <View style={styles.timelineConnector} />

            <View style={styles.timelineItem}>
              <View style={styles.timelineMarker}>
                <Text style={styles.timelineMarkerText}>⏱️</Text>
              </View>
              <View style={styles.timelineContent}>
                <Text style={styles.timelineLabel}>Durée totale</Text>
                <Text style={styles.timelineValue}>{formatDuration(booking.duration)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section Rapport d'Intervention */}
        <View style={styles.section}>
          <View style={styles.reportHeader}>
            <Text style={styles.sectionTitle}>📝 Rapport d'Intervention</Text>
            {isProvider && (
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => setIsEditingReport(!isEditingReport)}
              >
                <Text style={styles.editButtonText}>{isEditingReport ? 'Annuler' : 'Modifier'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {isEditingReport ? (
            <View style={styles.reportEditContainer}>
              <TextInput
                style={styles.reportInput}
                placeholder="Entrez le rapport d'intervention..."
                value={reportText}
                onChangeText={setReportText}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
              />
              <TouchableOpacity
                style={styles.saveReportButton}
                onPress={handleSaveReport}
                disabled={submittingReport}
              >
                {submittingReport ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveReportButtonText}>Enregistrer le Rapport</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.infoCard}>
              {booking.report ? (
                <Text style={styles.reportText}>{booking.report}</Text>
              ) : (
                <Text style={styles.emptyReportText}>
                  {isProvider
                    ? 'Aucun rapport enregistré. Cliquez sur "Modifier" pour en ajouter un.'
                    : 'Aucun rapport enregistré pour cette intervention.'}
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Notes additionnelles */}
        {booking.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📌 Notes Additionnelles</Text>
            <View style={styles.infoCard}>
              <Text style={styles.reportText}>{booking.notes}</Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              // TODO: Implement contact professional
              Alert.alert('Contact', `Contacter ${booking.provider_name}`);
            }}
          >
            <Text style={styles.actionButtonText}>📞 Contacter le Prestataire</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={() => {
              // TODO: Implement report download
              Alert.alert('Téléchargement', 'Rapport disponible en PDF');
            }}
          >
            <Text style={styles.actionButtonSecondaryText}>📥 Télécharger le Rapport</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const getStatusColor = (status) => {
  if (status === 'Terminé' || status === 'Completed') return '#10B981';
  if (status === 'En cours' || status === 'In Progress') return '#F59E0B';
  if (status === 'Annulé' || status === 'Cancelled') return '#EF4444';
  return '#6B7280';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff7f1',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  titleText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  subtitleText: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    flex: 1,
  },
  infoValue: {
    fontSize: 13,
    color: '#111827',
    flex: 1.5,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 8,
  },
  timelineContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  timelineMarkerText: {
    fontSize: 18,
  },
  timelineContent: {
    flex: 1,
    justifyContent: 'center',
  },
  timelineLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  timelineValue: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '500',
    marginTop: 4,
  },
  timelineConnector: {
    width: 2,
    height: 20,
    backgroundColor: '#FEE2E2',
    marginLeft: 19,
    marginBottom: 8,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#EF4444',
    borderRadius: 8,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  reportEditContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reportInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#111827',
    marginBottom: 16,
    minHeight: 120,
  },
  saveReportButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveReportButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  reportText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
  },
  emptyReportText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  actionButtonsContainer: {
    marginTop: 24,
  },
  actionButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  actionButtonSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  actionButtonSecondaryText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },
});
