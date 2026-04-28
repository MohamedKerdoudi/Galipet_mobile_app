import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useUser } from '../components/UserContext';
import { fetchMarketplace } from '../services/api';
import HeaderWithBack from '../components/HeaderWithBack';

export default function MarketplaceScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [filter, setFilter] = useState('all');
  const { token } = useUser();

  useEffect(() => {
    if (!token) return;
    fetchMarketplace(token).then((response) => setItems(response.data)).catch(() => setItems([]));
  }, [token]);

  const addToCart = (item) => {
    setCart((current) => [...current, item]);
    Alert.alert('Succès', `${item.name} a été ajouté au panier.`);
  };

  const removeFromCart = (index) => {
    setCart((current) => current.filter((_, i) => i !== index));
  };

  const checkout = () => {
    if (!cart.length) return Alert.alert('Panier vide', 'Ajoutez un produit avant de valider.');
    const total = cart.reduce((sum, item) => sum + parseFloat(item.price), 0);
    Alert.alert(
      'Paiement',
      `Montant total: ${total.toFixed(2)} €\n\nPaiement Stripe en cours de déploiement...`,
      [{ text: 'OK' }]
    );
  };

  const categories = ['Tous les produits', 'Accessoires', 'Aliments', 'Jouets'];

  return (
    <View style={styles.container}>
      <HeaderWithBack
        title="Marketplace"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.cartBar}>
        <View>
          <Text style={styles.cartLabel}>Panier</Text>
          <Text style={styles.cartCount}>{cart.length} article(s)</Text>
        </View>
        <TouchableOpacity
          style={[styles.checkoutButton, !cart.length && styles.checkoutButtonDisabled]}
          onPress={checkout}
          disabled={!cart.length}
        >
          <Text style={styles.checkoutText}>Valider</Text>
        </TouchableOpacity>
      </View>

      {cart.length > 0 && (
        <View style={styles.cartItemsPreview}>
          <FlatList
            scrollEnabled={false}
            horizontal
            data={cart}
            keyExtractor={(_, index) => `cart-${index}`}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={styles.cartItemChip}
                onPress={() => removeFromCart(index)}
              >
                <Text style={styles.cartItemChipText}>{item.name} ✕</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Filter */}
      <View style={styles.filterRow}>
        {categories.map((cat, idx) => (
          <TouchableOpacity
            key={idx}
            style={[styles.filterButton, filter === cat && styles.filterButtonActive]}
            onPress={() => setFilter(cat)}
          >
            <Text style={[styles.filterText, filter === cat && styles.filterTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Products List */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardSubtitle}>{item.description}</Text>
              </View>
              <Text style={styles.cardPrice}>{Number(item.price).toFixed(2)} €</Text>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
              <Text style={styles.addButtonText}>+ Ajouter au panier</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucun produit disponible pour le moment.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff7f1' },
  cartBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  cartLabel: { fontSize: 12, color: '#6b7280', fontWeight: '600' },
  cartCount: { fontSize: 16, fontWeight: '800', color: '#e96f40' },
  checkoutButton: {
    backgroundColor: '#111827',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  checkoutButtonDisabled: { opacity: 0.5 },
  checkoutText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  cartItemsPreview: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  cartItemChip: {
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
  },
  cartItemChipText: { fontSize: 11, color: '#991b1b', fontWeight: '600' },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterButtonActive: { backgroundColor: '#111827', borderColor: '#111827' },
  filterText: { fontSize: 11, color: '#6b7280', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4, color: '#111' },
  cardSubtitle: { color: '#6b7280', fontSize: 12 },
  cardPrice: { fontSize: 16, fontWeight: '800', color: '#e96f40' },
  addButton: { backgroundColor: '#e96f40', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  empty: { marginTop: 24, textAlign: 'center', color: '#6b7280' },
});
