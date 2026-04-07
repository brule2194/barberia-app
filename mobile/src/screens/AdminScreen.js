import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';

const AdminScreen = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState('month');

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/admin/stats/income?period=${period}`);
      setStats(response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [period]);

  if (loading) return <View style={globalStyles.centered}><ActivityIndicator color={COLORS.primary} /></View>;

  const totalIncome = stats.reduce((acc, curr) => acc + curr.total_income, 0);

  return (
    <ScrollView 
      style={globalStyles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchStats();}} />}
    >
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Dashboard Admin</Text>
        
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          {['day', 'month', 'year'].map(p => (
            <TouchableOpacity 
              key={p} 
              style={[
                { flex: 1, padding: 10, borderRadius: 10, backgroundColor: COLORS.card, alignItems: 'center' },
                period === p && { backgroundColor: COLORS.primary }
              ]}
              onPress={() => setPeriod(p)}
            >
              <Text style={{ color: period === p ? '#000' : '#fff', fontWeight: 'bold', fontSize: 10, textTransform: 'uppercase' }}>
                {p === 'day' ? 'Hoy' : p === 'month' ? 'Mes' : 'Año'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[globalStyles.card, { alignItems: 'center', paddingVertical: 30 }]}>
          <Text style={{ color: COLORS.textSecondary, fontSize: 12, fontWeight: 'bold' }}>INGRESOS TOTALES</Text>
          <Text style={{ color: COLORS.primary, fontSize: 36, fontWeight: 'bold' }}>${totalIncome.toLocaleString()}</Text>
        </View>

        <Text style={[globalStyles.sectionTitle, { fontSize: 18, marginTop: 10 }]}>Por Especialista</Text>
        {stats.map(s => {
          const percentage = totalIncome > 0 ? (s.total_income / totalIncome) * 100 : 0;
          return (
            <View key={s.staff_id} style={[globalStyles.card, { borderLeftWidth: 0, padding: 15 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>{s.staff_name}</Text>
                <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>${s.total_income.toLocaleString()}</Text>
              </View>
              <View style={{ height: 6, backgroundColor: COLORS.cardBorder, borderRadius: 3, overflow: 'hidden' }}>
                <View style={{ width: `${percentage}%`, height: '100%', backgroundColor: COLORS.primary }} />
              </View>
              <Text style={{ color: COLORS.textSecondary, fontSize: 10, marginTop: 5 }}>{s.appointment_count} servicios realizados</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

export default AdminScreen;
