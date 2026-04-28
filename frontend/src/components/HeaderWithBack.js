import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function HeaderWithBack({ title, onBack, rightComponent, style }) {
  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backText}>← Retour</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{title}</Text>
      {rightComponent && <View style={styles.rightContainer}>{rightComponent}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  backText: {
    color: '#e96f40',
    fontWeight: '700',
    fontSize: 14,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
  },
  rightContainer: {
    alignItems: 'flex-end',
  },
});
