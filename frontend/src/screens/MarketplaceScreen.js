import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchMarketplace } from '../services/api';

export default function MarketplaceScreen() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const { token } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchMarketplace(token).then((response) => setItems(response.data)).catch(() => setItems([]));
  }, [token]);

  const addToCart = (item) => {
    setCart((current) => [...current, item]);
    Alert.alert('Ajouté au panier', `${item.name} a été ajouté à votre panier.`);
  };

  const checkout = () => {
    if (!cart.length) return Alert.alert('Panier vide', 'Ajoutez un produit avant de valider.');
    Alert.alert('Paiement simulé', 'Votre commande a été prise en compte. Intégration paiement à déployer.');
    setCart([]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Marketplace</Text>
      <View style={styles.cartBar}>
        <Text style={styles.cartText}>Panier : {cart.length} article(s)</Text>
        <TouchableOpacity style={styles.checkoutButton} onPress={checkout}>
          <Text style={styles.checkoutText}>Valider</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>{item.description}</Text>
            <Text style={styles.cardPrice}>{Number(item.price).toFixed(2)} €</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
              <Text style={styles.addButtonText}>Ajouter au panier</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucun produit disponible pour le moment.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1', padding: 24 },
  title: { fontSize: 32, fontWeight: '800', color: '#111', marginBottom: 16 },
  cartBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, backgroundColor: '#fff', padding: 16, borderRadius: 20, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  cartText: { color: '#111', fontWeight: '700' },
  checkoutButton: { backgroundColor: '#111827', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16 },
  checkoutText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 24, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, color: '#111' },
  cardSubtitle: { color: '#6b7280', marginBottom: 12 },
  cardPrice: { fontSize: 16, fontWeight: '700', color: '#e96f40', marginBottom: 12 },
  addButton: { backgroundColor: '#e96f40', paddingVertical: 12, borderRadius: 16, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: '700' },
  empty: { marginTop: 24, textAlign: 'center', color: '#6b7280' },
});
