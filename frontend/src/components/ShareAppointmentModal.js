import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  ActivityIndicator
} from 'react-native';
import { shareAppointmentInfo } from '../services/api';

export default function ShareAppointmentModal({
  visible,
  onClose,
  selectedConversation,
  token,
  user
}) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleShareAppointment = async (booking) => {
    try {
      setLoading(true);

      const appointmentData = {
        title: booking.title,
        date: new Date(booking.date).toLocaleString('fr-FR'),
        location: 'Sur place',
        notes: booking.notes || 'Aucune note',
        provider: booking.provider,
        status: booking.status
      };

      await shareAppointmentInfo(token, {
        receiverId: selectedConversation?.id,
        bookingDetails: appointmentData
      });

      Alert.alert('Succès', 'Information de rendez-vous partagée!');
      onClose();
    } catch (error) {
      console.error('Error sharing appointment:', error);
      Alert.alert('Erreur', 'Impossible de partager le rendez-vous');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Partager un Rendez-vous</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            {bookings.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Aucun rendez-vous à partager</Text>
              </View>
            ) : (
              bookings.map(booking => (
                <View key={booking.id} style={styles.appointmentCard}>
                  <View style={styles.appointmentHeader}>
                    <Text style={styles.appointmentTitle}>{booking.title}</Text>
                    <Text style={[styles.appointmentStatus, { color: getStatusColor(booking.status) }]}>
                      {booking.status}
                    </Text>
                  </View>

                  <View style={styles.appointmentDetails}>
                    <Text style={styles.detailLabel}>📅 Date:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(booking.date).toLocaleString('fr-FR')}
                    </Text>

                    <Text style={styles.detailLabel}>👨‍💼 Prestataire:</Text>
                    <Text style={styles.detailValue}>{booking.provider}</Text>

                    {booking.notes && (
                      <>
                        <Text style={styles.detailLabel}>📝 Notes:</Text>
                        <Text style={styles.detailValue}>{booking.notes}</Text>
                      </>
                    )}
                  </View>

                  <TouchableOpacity
                    style={styles.shareButton}
                    onPress={() => handleShareAppointment(booking)}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.shareButtonText}>📤 Partager</Text>
                    )}
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const getStatusColor = (status) => {
  switch (status) {
    case 'Terminé':
    case 'Completed':
      return '#10B981';
    case 'En cours':
    case 'In Progress':
      return '#F59E0B';
    default:
      return '#6B7280';
  }
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 20
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827'
  },
  modalCloseButton: {
    fontSize: 24,
    color: '#6B7280'
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280'
  },
  appointmentCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1
  },
  appointmentStatus: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#FEF2F2',
    borderRadius: 4
  },
  appointmentDetails: {
    marginBottom: 12
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 8
  },
  detailValue: {
    fontSize: 13,
    color: '#111827',
    marginTop: 2
  },
  shareButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700'
  }
});
