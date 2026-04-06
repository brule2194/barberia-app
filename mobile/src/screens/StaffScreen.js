import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, Alert } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';

const StaffScreen = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStaffAppointments = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/staff-appointments`);
      setAppointments(response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffAppointments();
  }, []);

  const markAsViewed = async (id) => {
    try {
      await axios.patch(`${BASE_URL}/appointments/${id}/viewed`);
      fetchStaffAppointments();
    } catch (e) {}
  };

  if (loading) return <View style={globalStyles.centered}><ActivityIndicator color={COLORS.primary} /></View>;

  return (
    <ScrollView style={globalStyles.container}>
      <Header />
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Agenda del Staff</Text>
        {appointments.map(a => (
          <View key={a.id} style={[globalStyles.card, a.is_new && { borderColor: COLORS.success, borderLeftWidth: 8 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>{a.client_name}</Text>
                <Text style={{ color: COLORS.textSecondary }}>{a.service?.name}</Text>
                <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>{new Date(a.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
              {a.is_new && (
                <TouchableOpacity 
                  style={{ backgroundColor: COLORS.success, padding: 10, borderRadius: 10, alignSelf: 'center' }}
                  onPress={() => markAsViewed(a.id)}
                >
                  <Text style={{ color: '#000', fontWeight: 'bold', fontSize: 10 }}>MARCAR LEÍDO</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
        {appointments.length === 0 && <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginTop: 40 }}>No tienes citas para hoy</Text>}
      </View>
    </ScrollView>
  );
};

export default StaffScreen;
