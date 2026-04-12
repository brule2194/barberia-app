import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, StyleSheet } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';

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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchStats();}} tintColor={COLORS.primary} />}
    >
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Dashboard Real-Time</Text>
        
        <View style={styles.periodRow}>
          {[
            { id: 'day', label: 'Hoy' },
            { id: 'month', label: 'Mes' },
            { id: 'year', label: 'Año' }
          ].map(p => (
            <TouchableOpacity 
              key={p.id} 
              style={[styles.periodBtn, period === p.id && styles.periodBtnActive]}
              onPress={() => setPeriod(p.id)}
            >
              <Text style={[styles.periodText, period === p.id && styles.periodTextActive]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.mainCard}>
          <Ionicons name="cash-outline" size={40} color={COLORS.primary} />
          <Text style={styles.mainCardLabel}>Ingresos Totales</Text>
          <Text style={styles.mainCardValue}>${totalIncome.toLocaleString()}</Text>
        </View>

        <View style={styles.statsList}>
          <Text style={styles.listTitle}>Rendimiento por Staff</Text>
          {stats.map(s => {
            const percentage = totalIncome > 0 ? (s.total_income / totalIncome) * 100 : 0;
            return (
              <View key={s.staff_id} style={styles.statItem}>
                <View style={styles.statHeader}>
                  <View style={styles.staffInfo}>
                    <View style={styles.staffAvatar}>
                      <Text style={styles.avatarText}>{s.staff_name.charAt(0)}</Text>
                    </View>
                    <Text style={styles.staffName}>{s.staff_name}</Text>
                  </View>
                  <Text style={styles.staffIncome}>${s.total_income.toLocaleString()}</Text>
                </View>
                
                <View style={styles.progressContainer}>
                  <View style={[styles.progressBar, { width: `${percentage}%` }]} />
                </View>
                
                <View style={styles.statFooter}>
                  <Text style={styles.statSmall}>{s.appointment_count} servicios</Text>
                  <Text style={styles.statSmall}>{percentage.toFixed(1)}% del total</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  periodRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 15,
    padding: 5,
    marginBottom: 25,
    gap: 5,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  periodBtnActive: {
    backgroundColor: COLORS.primary,
  },
  periodText: {
    color: COLORS.textSecondary,
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  periodTextActive: {
    color: '#000',
  },
  mainCard: {
    backgroundColor: COLORS.card,
    padding: 30,
    borderRadius: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginBottom: 30,
  },
  mainCardLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  mainCardValue: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '900',
  },
  statsList: {
    gap: 15,
  },
  listTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statItem: {
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  staffInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  staffAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 12 },
  staffName: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  staffIncome: { color: COLORS.primary, fontWeight: 'bold', fontSize: 16 },
  progressContainer: {
    height: 6,
    backgroundColor: COLORS.background,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  statFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statSmall: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default AdminScreen;
