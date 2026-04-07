import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';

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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchServices();}} />}
    >
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Servicios</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {services.map(s => (
            <TouchableOpacity 
              key={s.id} 
              style={[globalStyles.card, { width: '48%', padding: 12, borderLeftWidth: 3 }]}
              onPress={() => onSelectService(s)}
            >
              <Text style={[globalStyles.cardTitle, { fontSize: 14 }]}>{s.name}</Text>
              <Text style={{ color: COLORS.textSecondary, fontSize: 10, height: 30 }} numberOfLines={2}>{s.description}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <Text style={{ color: COLORS.primary, fontWeight: 'bold', fontSize: 12 }}>${s.price}</Text>
                <Text style={{ color: COLORS.textSecondary, fontSize: 9 }}>{s.duration_minutes}m</Text>
              </View>
              <View style={{ backgroundColor: COLORS.primary, marginTop: 8, paddingVertical: 4, borderRadius: 6, alignItems: 'center' }}>
                <Text style={{ color: '#000', fontWeight: 'bold', fontSize: 10 }}>RESERVAR</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default HomeScreen;
