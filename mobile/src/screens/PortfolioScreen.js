import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, Image, StyleSheet } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';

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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchPortfolio();}} tintColor={COLORS.primary} />}
    >
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Galería de Estilos</Text>
        {items.map(item => (
          <View key={item.id} style={styles.portfolioCard}>
            <Image 
              source={{ uri: item.image_url }} 
              style={styles.image} 
              resizeMode="cover"
            />
            <View style={styles.overlay}>
              <View style={styles.info}>
                <Text style={styles.staffName}>@{item.staff?.username}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </View>
              <TouchableOpacity 
                style={styles.likeBtn}
                onPress={() => handleLike(item.id)}
              >
                <Ionicons name="heart" size={24} color={COLORS.primary} />
                <Text style={styles.likeCount}>{item.likes_count}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        {items.length === 0 && (
          <View style={globalStyles.centered}>
            <Ionicons name="camera-outline" size={64} color={COLORS.cardBorder} />
            <Text style={{ color: COLORS.textSecondary, marginTop: 10 }}>Aún no hay fotos</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  portfolioCard: {
    backgroundColor: COLORS.card,
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: 25,
    height: 400,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  info: {
    flex: 1,
    marginRight: 10,
  },
  staffName: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  description: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  likeBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 18,
    alignItems: 'center',
    gap: 2,
  },
  likeCount: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
});

export default PortfolioScreen;
