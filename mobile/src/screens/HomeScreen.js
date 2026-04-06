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
      <Header />
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Nuestros Servicios</Text>
        {services.map(s => (
          <View key={s.id} style={globalStyles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={globalStyles.cardTitle}>{s.name}</Text>
                <Text style={{ color: COLORS.textSecondary }}>{s.description}</Text>
                <Text style={{ color: COLORS.primary, fontWeight: 'bold', marginTop: 5 }}>{s.duration_minutes} min</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: COLORS.text, fontSize: 18, fontWeight: 'bold' }}>${s.price}</Text>
                <TouchableOpacity 
                  style={{ backgroundColor: COLORS.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, marginTop: 10 }}
                  onPress={() => onSelectService(s)}
                >
                  <Text style={{ color: '#000', fontWeight: 'bold' }}>RESERVAR</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default HomeScreen;
