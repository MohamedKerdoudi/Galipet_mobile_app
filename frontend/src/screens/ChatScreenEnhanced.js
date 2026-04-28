import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Image,
  ActivityIndicator
} from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchMessages, sendMessage, fetchLocations, fetchBookingDetails } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function ChatScreenEnhanced({ navigation }) {
  const { token, user } = useUser();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [conversationMessages, setConversationMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [messageRefresh, setMessageRefresh] = useState(0);
  const flatListRef = useRef(null);

  // Charger les messages et les contacts
  useEffect(() => {
    if (!token) return;
    loadData();
    // Refresh des messages toutes les 3 secondes
    const interval = setInterval(() => {
      loadData();
    }, 3000);
    return () => clearInterval(interval);
  }, [token, messageRefresh]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [messagesResponse, contactsResponse] = await Promise.all([
        fetchMessages(token),
        fetchLocations(token)
      ]);

      // Organiser les messages par conversation
      const msgs = messagesResponse.data || [];
      const convMap = {};

      msgs.forEach(msg => {
        const otherUserId = msg.sender_id === user?.id ? msg.receiver_id : msg.sender_id;
        const otherUserName = msg.sender_id === user?.id ? msg.receiver_name : msg.sender_name;
        
        if (!convMap[otherUserId]) {
          convMap[otherUserId] = {
            id: otherUserId,
            name: otherUserName,
            lastMessage: msg.content,
            lastTime: msg.created_at,
            unread: 0,
            messages: []
          };
        }
        convMap[otherUserId].messages.push(msg);
        // Compter les non lus
        if (msg.receiver_id === user?.id && !msg.read) {
          convMap[otherUserId].unread += 1;
        }
      });

      const convArray = Object.values(convMap).sort((a, b) => 
        new Date(b.lastTime) - new Date(a.lastTime)
      );

      setConversations(convArray);

      // Charger les contacts filtrés
      const filteredContacts = (contactsResponse.data || []).filter(
        item => item.id !== user?.id
      );
      setContacts(filteredContacts);

      // Si une conversation est sélectionnée, rafraîchir ses messages
      if (selectedConversation) {
        const updatedConv = convMap[selectedConversation.id];
        if (updatedConv) {
          setSelectedConversation(updatedConv);
          setConversationMessages(updatedConv.messages);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    setConversationMessages(conversation.messages || []);
    setSearchQuery('');
  };

  const handleSendMessage = async () => {
    if (!selectedConversation || !draft.trim()) {
      Alert.alert('Erreur', 'Écrivez un message avant d\'envoyer.');
      return;
    }

    try {
      const response = await sendMessage(token, {
        receiverId: selectedConversation.id,
        content: draft.trim()
      });

      // Ajouter le message à la conversation
      const newMessage = {
        ...response.data,
        sender_name: user?.name,
        receiver_name: selectedConversation.name
      };

      setConversationMessages(prev => [newMessage, ...prev]);
      setDraft('');

      // Scroll vers le haut (nouveau message)
      if (flatListRef.current) {
        flatListRef.current.scrollToIndex({ index: 0, animated: true });
      }

      // Rafraîchir les conversations
      setMessageRefresh(prev => prev + 1);
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Erreur', 'Impossible d\'envoyer le message.');
    }
  };

  const handleViewMap = () => {
    if (selectedConversation?.id) {
      navigation.navigate('MapScreenWithHistory');
    }
  };

  const handleShowInfo = async () => {
    // Récupérer les infos du contact
    setShowInfoModal(true);
  };

  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.conversationItem,
        selectedConversation?.id === item.id && styles.conversationItemSelected
      ]}
      onPress={() => handleSelectConversation(item)}
    >
      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={styles.conversationName}>{item.name}</Text>
          <Text style={styles.conversationTime}>
            {new Date(item.lastTime).toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View>
        <Text style={styles.conversationPreview} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
      {item.unread > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadBadgeText}>{item.unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderMessage = ({ item, index }) => {
    const isOwn = item.sender_id === user?.id;
    const showTime = index === conversationMessages.length - 1 || 
      (index < conversationMessages.length - 1 && 
       new Date(conversationMessages[index + 1].created_at).getTime() - 
       new Date(item.created_at).getTime() > 60000);

    return (
      <View style={[styles.messageRow, isOwn ? styles.messageRowOwn : styles.messageRowOther]}>
        <View
          style={[
            styles.messageBubble,
            isOwn ? styles.messageBubbleOwn : styles.messageBubbleOther
          ]}
        >
          <Text style={[styles.messageText, isOwn ? styles.messageTextOwn : styles.messageTextOther]}>
            {item.content}
          </Text>
          {showTime && (
            <Text style={[styles.messageTime, isOwn ? styles.messageTimeOwn : styles.messageTimeOther]}>
              {new Date(item.created_at).toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          )}
        </View>
      </View>
    );
  };

  if (loading && conversations.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Messagerie</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EF4444" />
          <Text style={styles.loadingText}>Chargement des messages...</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={styles.header}>
        <Text style={styles.title}>💬 Messagerie</Text>
        {selectedConversation && (
          <TouchableOpacity
            style={styles.mapButtonInHeader}
            onPress={handleViewMap}
          >
            <Text style={styles.mapButtonText}>📍 Carte</Text>
          </TouchableOpacity>
        )}
      </View>

      {!selectedConversation ? (
        <>
          {/* Liste des conversations */}
          <TextInput
            style={styles.searchInput}
            placeholder="🔍 Chercher une conversation..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          {filteredConversations.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Aucune conversation</Text>
              <Text style={styles.emptySubtext}>
                Commencez à discuter avec un professionnel ou un client
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredConversations}
              keyExtractor={(item) => `conv-${item.id}`}
              renderItem={renderConversationItem}
              contentContainerStyle={styles.conversationsList}
              scrollEnabled={true}
            />
          )}
        </>
      ) : (
        <>
          {/* Écran de conversation */}
          <View style={styles.conversationHeader2}>
            <TouchableOpacity onPress={() => setSelectedConversation(null)}>
              <Text style={styles.backButton}>← Retour</Text>
            </TouchableOpacity>
            <Text style={styles.conversationTitle}>{selectedConversation.name}</Text>
            <TouchableOpacity onPress={handleShowInfo}>
              <Text style={styles.infoButton}>ℹ️</Text>
            </TouchableOpacity>
          </View>

          {/* Messages */}
          {conversationMessages.length === 0 ? (
            <View style={styles.emptyMessagesContainer}>
              <Text style={styles.emptyMessagesText}>Aucun message</Text>
              <Text style={styles.emptyMessagesSubtext}>
                Commencez la conversation en envoyant un message
              </Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={conversationMessages}
              keyExtractor={(item) => `msg-${item.id}`}
              renderItem={renderMessage}
              inverted
              contentContainerStyle={styles.messagesList}
              scrollEnabled={true}
            />
          )}

          {/* Input zone */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.messageInput}
              placeholder={`Message à ${selectedConversation.name}...`}
              value={draft}
              onChangeText={setDraft}
              multiline
              maxHeight={100}
            />
            <TouchableOpacity
              style={styles.sendBtn}
              onPress={handleSendMessage}
            >
              <Text style={styles.sendBtnText}>📤</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.mapBtn}
              onPress={handleViewMap}
            >
              <Text style={styles.mapBtnText}>📍</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Modal info contact */}
      <Modal
        visible={showInfoModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInfoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setShowInfoModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>

            <Text style={styles.modalTitle}>{selectedConversation?.name}</Text>

            <View style={styles.modalInfo}>
              <Text style={styles.modalLabel}>📧 Email:</Text>
              <Text style={styles.modalValue}>
                {contacts.find(c => c.id === selectedConversation?.id)?.email || 'Non disponible'}
              </Text>

              <Text style={styles.modalLabel}>📞 Téléphone:</Text>
              <Text style={styles.modalValue}>
                {contacts.find(c => c.id === selectedConversation?.id)?.phone || 'Non disponible'}
              </Text>

              <Text style={styles.modalLabel}>📍 Adresse:</Text>
              <Text style={styles.modalValue}>
                {contacts.find(c => c.id === selectedConversation?.id)?.address || 'Non disponible'}
              </Text>

              <Text style={styles.modalLabel}>👤 Rôle:</Text>
              <Text style={styles.modalValue}>
                {contacts.find(c => c.id === selectedConversation?.id)?.role === 'professional' 
                  ? '👨‍💼 Professionnel' 
                  : '👤 Client'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setShowInfoModal(false);
                handleViewMap();
              }}
            >
              <Text style={styles.modalButtonText}>📍 Voir la localisation</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff7f1'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827'
  },
  mapButtonInHeader: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  mapButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600'
  },
  searchInput: {
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  conversationsList: {
    paddingHorizontal: 16
  },
  conversationItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  conversationItemSelected: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444'
  },
  conversationContent: {
    flex: 1
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  conversationName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827'
  },
  conversationTime: {
    fontSize: 12,
    color: '#9CA3AF'
  },
  conversationPreview: {
    fontSize: 13,
    color: '#6B7280'
  },
  unreadBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280'
  },
  conversationHeader2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  backButton: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444'
  },
  conversationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    textAlign: 'center'
  },
  infoButton: {
    fontSize: 18
  },
  messagesList: {
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  messageRow: {
    marginBottom: 8,
    flexDirection: 'row'
  },
  messageRowOwn: {
    justifyContent: 'flex-end'
  },
  messageRowOther: {
    justifyContent: 'flex-start'
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16
  },
  messageBubbleOwn: {
    backgroundColor: '#EF4444'
  },
  messageBubbleOther: {
    backgroundColor: '#F3F4F6'
  },
  messageText: {
    fontSize: 14
  },
  messageTextOwn: {
    color: '#FFFFFF'
  },
  messageTextOther: {
    color: '#111827'
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4
  },
  messageTimeOwn: {
    color: '#FFFFFF'
  },
  messageTimeOther: {
    color: '#6B7280'
  },
  emptyMessagesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyMessagesText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8
  },
  emptyMessagesSubtext: {
    fontSize: 13,
    color: '#6B7280'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF'
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    fontSize: 14,
    maxHeight: 100
  },
  sendBtn: {
    backgroundColor: '#EF4444',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8
  },
  sendBtnText: {
    fontSize: 18
  },
  mapBtn: {
    backgroundColor: '#10B981',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  mapBtnText: {
    fontSize: 18
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280'
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '70%'
  },
  modalClose: {
    alignSelf: 'flex-end',
    marginBottom: 16
  },
  modalCloseText: {
    fontSize: 24,
    color: '#6B7280'
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 16
  },
  modalInfo: {
    marginBottom: 16
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12
  },
  modalValue: {
    fontSize: 14,
    color: '#111827',
    marginTop: 4
  },
  modalButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700'
  }
});
