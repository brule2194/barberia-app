import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../styles';

const Header = () => (
  <View style={styles.header}>
    <Ionicons name="cut" size={32} color={COLORS.primary} style={styles.icon} />
    <View>
      <Text style={styles.title}>Barbería El Estilo</Text>
      <Text style={styles.subtitle}>Arte y Precisión</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  icon: {
    marginRight: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: -2,
  },
});

export default Header;
