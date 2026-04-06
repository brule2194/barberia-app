import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, Image } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';

const PortfolioScreen = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPortfolio = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/portfolio`);
      setItems(response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleLike = async (id) => {
    try {
      await axios.post(`${BASE_URL}/portfolio/${id}/react`);
      fetchPortfolio();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <View style={globalStyles.centered}><ActivityIndicator color={COLORS.primary} /></View>;

  return (
    <ScrollView 
      style={globalStyles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchPortfolio();}} />}
    >
      <Header />
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Portafolio de Estilos</Text>
        {items.map(item => (
          <View key={item.id} style={[globalStyles.card, { padding: 0, overflow: 'hidden' }]}>
            <View style={{ height: 300, backgroundColor: '#333' }}>
              <Text style={{ color: '#555', textAlign: 'center', marginTop: 140 }}>[ {item.image_url} ]</Text>
            </View>
            <View style={{ padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: COLORS.primary, fontWeight: 'bold', fontSize: 12 }}>@{item.staff?.username}</Text>
                <Text style={{ color: COLORS.text, fontSize: 14 }}>{item.description}</Text>
              </View>
              <TouchableOpacity 
                style={{ backgroundColor: COLORS.cardBorder, padding: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 5 }}
                onPress={() => handleLike(item.id)}
              >
                <Text>❤️</Text>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>{item.likes_count}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default PortfolioScreen;
