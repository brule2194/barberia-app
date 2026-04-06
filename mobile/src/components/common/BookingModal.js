import React, { useState, useEffect } from 'react';
import { View, Text, Modal, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../../config';
import { globalStyles, COLORS } from '../../styles';

const BookingModal = ({ service, visible, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [specialists, setSpecialists] = useState([]);
  const [formData, setFormData] = useState({ client_name: '', client_phone: '', start_time: '', staff_id: null });

  useEffect(() => {
    if (visible) {
      axios.get(`${BASE_URL}/specialists`).then(res => setSpecialists(res.data)).catch(() => {});
    }
  }, [visible]);

  const handleBooking = async () => {
    if (!formData.client_name || !formData.client_phone || !formData.start_time) {
      Alert.alert('Error', 'Completa los campos obligatorios');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/appointments`, { ...formData, service_id: service.id });
      Alert.alert('Éxito', 'Cita reservada correctamente');
      onSuccess();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.detail || 'No se pudo reservar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: COLORS.background, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '90%' }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={{ color: COLORS.textSecondary, fontSize: 12, fontWeight: 'bold' }}>RESERVANDO SERVICIO</Text>
            <Text style={{ color: COLORS.primary, fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>{service?.name}</Text>

            <TextInput 
              style={[globalStyles.input, { marginBottom: 15 }]} 
              placeholder="Tu Nombre" 
              placeholderTextColor={COLORS.textSecondary}
              value={formData.client_name}
              onChangeText={t => setFormData({ ...formData, client_name: t })}
            />
            <TextInput 
              style={[globalStyles.input, { marginBottom: 15 }]} 
              placeholder="Tu Teléfono" 
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="phone-pad"
              value={formData.client_phone}
              onChangeText={t => setFormData({ ...formData, client_phone: t })}
            />
            <TextInput 
              style={[globalStyles.input, { marginBottom: 20 }]} 
              placeholder="Fecha y Hora (YYYY-MM-DD HH:MM)" 
              placeholderTextColor={COLORS.textSecondary}
              value={formData.start_time}
              onChangeText={t => setFormData({ ...formData, start_time: t })}
            />

            <Text style={{ color: COLORS.primary, fontWeight: 'bold', marginBottom: 10 }}>¿Con quién prefieres?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 25 }}>
              <TouchableOpacity 
                style={[{ padding: 12, borderRadius: 12, marginRight: 10, borderWidth: 1, borderColor: COLORS.cardBorder }, !formData.staff_id && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
                onPress={() => setFormData({ ...formData, staff_id: null })}
              >
                <Text style={{ color: !formData.staff_id ? '#000' : '#fff', fontWeight: 'bold' }}>Cualquiera</Text>
              </TouchableOpacity>
              {specialists.map(s => (
                <TouchableOpacity 
                  key={s.id} 
                  style={[{ padding: 12, borderRadius: 12, marginRight: 10, borderWidth: 1, borderColor: COLORS.cardBorder }, formData.staff_id === s.id && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
                  onPress={() => setFormData({ ...formData, staff_id: s.id })}
                >
                  <Text style={{ color: formData.staff_id === s.id ? '#000' : '#fff', fontWeight: 'bold' }}>{s.full_name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={{ flex: 1, padding: 15 }} onPress={onClose}>
                <Text style={{ color: '#fff', textAlign: 'center' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={{ flex: 1, backgroundColor: COLORS.primary, padding: 15, borderRadius: 15 }} 
                onPress={handleBooking}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#000" /> : <Text style={{ color: '#000', fontWeight: 'bold', textAlign: 'center' }}>CONFIRMAR</Text>}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default BookingModal;
