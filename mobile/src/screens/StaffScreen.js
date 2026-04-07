import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, Alert, TextInput } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';

const StaffScreen = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setSubmitting] = useState(false);
  const [portfolioData, setPortfolioData] = useState({ description: '', image_url: '' });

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

  const handleUpload = async () => {
    if (!portfolioData.description || !portfolioData.image_url) {
      Alert.alert('Error', 'Completa la descripción y URL de imagen');
      return;
    }
    setSubmitting(true);
    try {
      // Simulación de subida (en mobile real se usaría FormData y el endpoint /upload)
      // Pero para este entorno usaremos el endpoint standard POST /portfolio
      await axios.post(`${BASE_URL}/portfolio`, {
        description: portfolioData.description,
        image_url: portfolioData.image_url,
        staff_id: 0 // El backend lo ignora y usa el current_user
      });
      Alert.alert('Éxito', 'Trabajo publicado en el portafolio');
      setPortfolioData({ description: '', image_url: '' });
    } catch (e) {
      Alert.alert('Error', 'No se pudo subir la foto');
    } finally {
      setSubmitting(false);
    }
  };

  const markAsViewed = async (id) => {
    try {
      await axios.patch(`${BASE_URL}/appointments/${id}/viewed`);
      fetchStaffAppointments();
    } catch (e) {}
  };

  if (loading) return <View style={globalStyles.centered}><ActivityIndicator color={COLORS.primary} /></View>;

  return (
    <ScrollView style={globalStyles.container}>
      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>Subir Trabajo</Text>
        <View style={{ backgroundColor: COLORS.card, padding: 15, borderRadius: 15, marginBottom: 25, borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.primary }}>
          <TextInput 
            style={[globalStyles.input, { marginBottom: 10, fontSize: 12 }]} 
            placeholder="URL de la Foto (Ej: https://...)" 
            placeholderTextColor={COLORS.textSecondary}
            value={portfolioData.image_url}
            onChangeText={t => setPortfolioData({...portfolioData, image_url: t})}
          />
          <TextInput 
            style={[globalStyles.input, { marginBottom: 15, fontSize: 12 }]} 
            placeholder="Descripción del corte" 
            placeholderTextColor={COLORS.textSecondary}
            value={portfolioData.description}
            onChangeText={t => setPortfolioData({...portfolioData, description: t})}
          />
          <TouchableOpacity 
            style={[globalStyles.primaryBtn, { marginBottom: 0, paddingVertical: 10 }]} 
            onPress={handleUpload}
            disabled={uploading}
          >
            {uploading ? <ActivityIndicator color="#000" /> : <Text style={[globalStyles.primaryBtnText, { fontSize: 12 }]}>PUBLICAR EN PORTAFOLIO</Text>}
          </TouchableOpacity>
        </View>

        <Text style={globalStyles.sectionTitle}>Mi Agenda</Text>
        {appointments.map(a => (
          <View key={a.id} style={[globalStyles.card, a.is_new && { borderColor: COLORS.success, borderLeftWidth: 8 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>{a.client_name}</Text>
                <Text style={{ color: COLORS.textSecondary, fontSize: 12 }}>{a.service?.name}</Text>
                <Text style={{ color: COLORS.primary, fontWeight: 'bold', fontSize: 14, marginTop: 5 }}>
                  {new Date(a.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hrs
                </Text>
              </View>
              {a.is_new && (
                <TouchableOpacity 
                  style={{ backgroundColor: COLORS.success, padding: 10, borderRadius: 10, alignSelf: 'center' }}
                  onPress={() => markAsViewed(a.id)}
                >
                  <Text style={{ color: '#000', fontWeight: 'bold', fontSize: 10 }}>OK</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
        {appointments.length === 0 && <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginTop: 40 }}>Sin citas hoy</Text>}
      </View>
    </ScrollView>
  );
};

export default StaffScreen;
