import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchMessages, sendMessage, fetchLocations } from '../services/api';

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const { token, user } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchMessages(token)
      .then((response) => setMessages(response.data))
      .catch(() => setMessages([]));
    fetchLocations(token)
      .then((response) => setContacts(response.data.filter((item) => item.id !== user?.id)))
      .catch(() => setContacts([]));
  }, [token, user]);

  const handleSend = async () => {
    if (!selectedContact || !draft.trim()) {
      return Alert.alert('Erreur', 'Sélectionnez un contact et saisissez un message.');
    }
    try {
      const response = await sendMessage(token, { receiverId: selectedContact.id, content: draft.trim() });
      setMessages((current) => [response.data, ...current]);
      setDraft('');
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d’envoyer le message.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Messagerie</Text>
      <FlatList
        data={contacts}
        horizontal
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.contactItem, selectedContact?.id === item.id && styles.contactSelected]}
            onPress={() => setSelectedContact(item)}
          >
            <Text style={[styles.contactText, selectedContact?.id === item.id && styles.contactTextSelected]}>{item.name}</Text>
            <Text style={styles.contactRole}>{item.role}</Text>
          </TouchableOpacity>
        )}
      />
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.sender_id === user?.id ? 'Moi' : item.sender_name || 'Contact'}</Text>
            <Text style={styles.cardMessage}>{item.content}</Text>
            <Text style={styles.cardTime}>{new Date(item.created_at).toLocaleString()}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 12 }}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={selectedContact ? `Message à ${selectedContact.name}` : 'Sélectionnez un contact'}
          value={draft}
          onChangeText={setDraft}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Text style={styles.sendText}>Envoyer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', color: '#111', marginBottom: 16 },
  contactItem: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginRight: 12, minWidth: 140, borderWidth: 1, borderColor: '#e2e8f0' },
  contactSelected: { backgroundColor: '#111827', borderColor: '#111827' },
  contactText: { fontWeight: '700', color: '#111' },
  contactTextSelected: { color: '#fff' },
  contactRole: { color: '#6b7280', marginTop: 4 },
  card: { backgroundColor: '#fff', padding: 18, borderRadius: 24, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 6, color: '#111' },
  cardMessage: { color: '#6b7280', marginBottom: 8 },
  cardTime: { color: '#9ca3af', fontSize: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  input: { flex: 1, backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  sendButton: { marginLeft: 12, backgroundColor: '#e96f40', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 20 },
  sendText: { color: '#fff', fontWeight: '700' },
});
