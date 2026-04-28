import React, { useEffect, useState, useRef } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchMessages, sendMessage, fetchMessageContacts, createWebSocketConnection } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function ChatScreen({ navigation }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { token, user } = useUser();
  const wsRef = useRef(null);
  const messageRefreshIntervalRef = useRef(null);

  // Initialize contacts and messages
  useEffect(() => {
    if (!token) return;
    
    const initialize = async () => {
      setLoading(true);
      try {
        await loadContacts();
        await loadMessages();
      } catch (err) {
        console.error('Initialization error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    initialize();
    
    // Refresh every 5 seconds
    const interval = setInterval(() => {
      loadContacts();
      loadMessages();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [token, user]);

  // Setup WebSocket connection for real-time messaging
  useEffect(() => {
    if (!token) return;
    
    try {
      const ws = createWebSocketConnection(token);
      
      ws.onopen = () => {
        console.log('WebSocket connected');
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.event === 'new_message' && data.data) {
            setMessages((prev) => [data.data, ...prev]);
            // Refresh contacts to update last active time
            loadContacts();
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
      
      ws.onclose = () => {
        console.log('WebSocket disconnected');
      };
      
      wsRef.current = ws;
      
      // Poll for new messages every 3 seconds as fallback
      messageRefreshIntervalRef.current = setInterval(() => {
        loadMessages();
      }, 3000);
      
      return () => {
        if (wsRef.current) {
          wsRef.current.close();
        }
        if (messageRefreshIntervalRef.current) {
          clearInterval(messageRefreshIntervalRef.current);
        }
      };
    } catch (err) {
      console.error('Error setting up WebSocket:', err);
      // Fallback to polling if WebSocket fails
      messageRefreshIntervalRef.current = setInterval(() => {
        loadMessages();
      }, 3000);
    }
  }, [token]);

  const loadContacts = async () => {
    if (!token) return;
    
    try {
      console.log('Loading contacts for user:', user?.id);
      const response = await fetchMessageContacts(token);
      if (response.data && Array.isArray(response.data)) {
        console.log('Contacts loaded from API:', response.data.length, response.data);
        setContacts(response.data);
        return;
      }
    } catch (error) {
      console.error('Error loading contacts from API:', error);
    }
    
    // If contacts endpoint fails, try to get unique contacts from messages
    try {
      const msgResponse = await fetchMessages(token);
      if (msgResponse.data && Array.isArray(msgResponse.data)) {
        console.log('Loading contacts from messages:', msgResponse.data.length);
        const contactsMap = new Map();
        msgResponse.data.forEach((msg) => {
          const isUserSender = msg.sender_id === user?.id;
          const contactId = isUserSender ? msg.receiver_id : msg.sender_id;
          const contactName = isUserSender ? msg.receiver_name : msg.sender_name;
          const contactRole = msg.receiver_role || msg.sender_role || 'user';
          
          // Only add contact if we have a valid ID
          if (contactId && !contactsMap.has(contactId)) {
            contactsMap.set(contactId, {
              id: contactId,
              name: contactName || `User ${contactId}`,
              role: contactRole,
              lastActive: msg.created_at,
            });
          }
        });
        const loadedContacts = Array.from(contactsMap.values());
        console.log('Contacts extracted from messages:', loadedContacts.length, loadedContacts);
        setContacts(loadedContacts);
      }
    } catch (err) {
      console.error('Error loading contacts from messages:', err);
      setContacts([]);
    }
  };

  const loadMessages = async () => {
    if (!token) return;
    
    try {
      const response = await fetchMessages(token);
      if (response.data && Array.isArray(response.data)) {
        console.log('Messages loaded:', response.data.length);
        setMessages(response.data);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      setMessages([]);
    }
  };

  const handleSend = async () => {
    if (!selectedContact || !draft.trim()) {
      return Alert.alert('Erreur', 'Sélectionnez un contact et saisissez un message.');
    }
    
    setIsSending(true);
    try {
      // Try to send via WebSocket first if connected
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'send_message',
          toUserId: selectedContact.id,
          content: draft.trim(),
        }));
        setDraft('');
      } else {
        // Fallback to REST API
        const response = await sendMessage(token, { 
          receiverId: selectedContact.id, 
          content: draft.trim() 
        });
        setMessages((current) => [response.data, ...current]);
        setDraft('');
      }
    } catch (err) {
      console.error('Error sending message:', err);
      Alert.alert('Erreur', 'Impossible d\'envoyer le message.');
    } finally {
      setIsSending(false);
    }
  };

  const filteredMessages = selectedContact
    ? messages.filter((m) => (m.sender_id === selectedContact.id && m.receiver_id === user?.id) || 
                             (m.sender_id === user?.id && m.receiver_id === selectedContact.id))
    : [];

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Messagerie"
        onBack={() => navigation.goBack()}
      />
      
      <View style={styles.content}>
        {/* Contacts List */}
        <Text style={styles.sectionLabel}>Vos contacts</Text>
        {loading && contacts.length === 0 ? (
          <ActivityIndicator size="small" color="#e96f40" style={{ marginVertical: 16 }} />
        ) : contacts.length === 0 ? (
          <Text style={styles.noContactsText}>Aucun contact pour le moment. Commencez une conversation!</Text>
        ) : (
          <FlatList
            data={contacts}
            horizontal
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 16, paddingHorizontal: 16 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.contactItem, selectedContact?.id === item.id && styles.contactSelected]}
                onPress={() => setSelectedContact(item)}
              >
                <Text style={[styles.contactText, selectedContact?.id === item.id && styles.contactTextSelected]}>
                  {item.name}
                </Text>
                <Text style={styles.contactRole}>{item.role === 'professional' ? '👔' : '👤'}</Text>
              </TouchableOpacity>
            )}
            showsHorizontalScrollIndicator={false}
          />
        )}

        {selectedContact ? (
          <>
            {/* Selected Contact Info */}
            <View style={styles.selectedContactInfo}>
              <Text style={styles.selectedContactName}>{selectedContact.name}</Text>
              <Text style={styles.selectedContactRole}>
                {selectedContact.role === 'professional' ? 'Professionnel' : 'Utilisateur'}
              </Text>
            </View>

            {/* Messages */}
            <FlatList
              data={filteredMessages}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <View style={[styles.messageItem, item.sender_id === user?.id ? styles.sentMessage : styles.receivedMessage]}>
                  <Text style={[styles.messageAuthor, item.sender_id === user?.id ? styles.sentAuthor : styles.receivedAuthor]}>
                    {item.sender_id === user?.id ? 'Vous' : selectedContact.name}
                  </Text>
                  <Text style={[styles.messageContent, item.sender_id === user?.id ? styles.sentText : styles.receivedText]}>{item.content}</Text>
                  <Text style={[styles.messageTime, item.sender_id === user?.id ? styles.sentTime : styles.receivedTime]}>
                    {new Date(item.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              )}
              contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
              ListEmptyComponent={
                <View style={styles.emptyMessages}>
                  <Text style={styles.emptyMessagesText}>Aucun message encore. Commencez la conversation!</Text>
                </View>
              }
              inverted
            />

            {/* Input */}
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder={`Message à ${selectedContact.name}...`}
                value={draft}
                onChangeText={setDraft}
                multiline
                editable={!isSending}
              />
              <TouchableOpacity 
                style={[styles.sendButton, isSending && styles.sendButtonDisabled]} 
                onPress={handleSend}
                disabled={isSending}
              >
                {isSending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.sendText}>➤</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.selectContactPrompt}>
            <Text style={styles.selectContactText}>Sélectionnez un contact pour démarrer une conversation</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  content: { flex: 1, backgroundColor: '#fff' },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#111', paddingTop: 12, paddingHorizontal: 16, marginBottom: 8 },
  noContactsText: { fontSize: 13, color: '#9ca3af', paddingHorizontal: 16, paddingVertical: 12, fontStyle: 'italic' },
  contactItem: { backgroundColor: '#f8fafc', borderRadius: 12, padding: 12, marginHorizontal: 4, minWidth: 90, borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center' },
  contactSelected: { backgroundColor: '#111827', borderColor: '#111827' },
  contactText: { fontWeight: '700', color: '#111', fontSize: 13 },
  contactTextSelected: { color: '#fff' },
  contactRole: { marginTop: 4, fontSize: 18 },
  selectedContactInfo: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff7f1',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  selectedContactName: { fontSize: 16, fontWeight: '700', color: '#111' },
  selectedContactRole: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  messageItem: {
    marginVertical: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    maxWidth: '80%',
  },
  sentMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#e96f40',
    marginHorizontal: 4,
  },
  receivedMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#f3f4f6',
    marginHorizontal: 4,
  },
  messageAuthor: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  sentAuthor: { color: '#ffd6c9' },
  receivedAuthor: { color: '#6b7280' },
  messageContent: { fontSize: 14, fontWeight: '500' },
  sentText: { color: '#fff' },
  receivedText: { color: '#111' },
  messageTime: { fontSize: 10, marginTop: 4 },
  sentTime: { color: '#ffd6c9' },
  receivedTime: { color: '#9ca3af' },
  emptyMessages: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyMessagesText: { color: '#9ca3af', fontSize: 13, textAlign: 'center' },
  selectContactPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectContactText: { fontSize: 14, color: '#6b7280', textAlign: 'center', paddingHorizontal: 20 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 12, gap: 8, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  input: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    maxHeight: 100,
    fontSize: 14,
  },
  sendButton: { backgroundColor: '#e96f40', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  sendButtonDisabled: { backgroundColor: '#d97d3c', opacity: 0.6 },
  sendText: { color: '#fff', fontWeight: '700', fontSize: 18 },
});
