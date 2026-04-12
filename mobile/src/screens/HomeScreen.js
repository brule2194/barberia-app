import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';

const HomeScreen = ({ onSelectService }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/services`);
      setServices(response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  if (loading) return <View style={globalStyles.centered}><ActivityIndicator color={COLORS.primary} /></View>;

  return (
    <ScrollView 
      style={globalStyles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchServices();}} tintColor={COLORS.primary} />}
    >
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Servicios</Text>
        <View style={styles.grid}>
          {services.map(s => (
            <TouchableOpacity 
              key={s.id} 
              style={styles.serviceCard}
              onPress={() => onSelectService(s)}
            >
              <View style={styles.iconContainer}>
                <Ionicons name="cut-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.serviceName} numberOfLines={1}>{s.name}</Text>
              <Text style={styles.serviceDesc} numberOfLines={2}>{s.description}</Text>
              
              <View style={styles.footer}>
                <View style={styles.priceTag}>
                  <Text style={styles.priceText}>${s.price}</Text>
                </View>
                <View style={styles.timeRow}>
                  <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                  <Text style={styles.timeText}>{s.duration_minutes}m</Text>
                </View>
              </View>

              <View style={styles.bookBtn}>
                <Text style={styles.bookBtnText}>RESERVAR</Text>
                <Ionicons name="chevron-forward" size={14} color="#000" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
  },
  serviceCard: {
    width: '47%',
    backgroundColor: COLORS.card,
    borderRadius: 25,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  iconContainer: {
    width: 45,
    height: 45,
    backgroundColor: COLORS.background,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  serviceDesc: {
    color: COLORS.textSecondary,
    fontSize: 10,
    lineHeight: 14,
    height: 30,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 12,
  },
  priceTag: {
    backgroundColor: 'rgba(197,160,89,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priceText: {
    color: COLORS.primary,
    fontWeight: '900',
    fontSize: 14,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  timeText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  bookBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    gap: 5,
  },
  bookBtnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 10,
  },
});

export default HomeScreen;
