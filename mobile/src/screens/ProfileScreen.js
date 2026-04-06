import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';
import { useAuth } from '../hooks/useAuth';

const ProfileScreen = () => {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null); // id de la cita
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const fetchMyAppointments = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/my-appointments`);
      setAppointments(response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyAppointments();
  }, []);

  const handlePay = async (id) => {
    try {
      await axios.post(`${BASE_URL}/appointments/${id}/pay`);
      Alert.alert('Éxito', 'Pago simulado correctamente');
      fetchMyAppointments();
    } catch (e) {
      Alert.alert('Error', 'No se pudo procesar el pago');
    }
  };

  const submitReview = async () => {
    try {
      await axios.post(`${BASE_URL}/appointments/${reviewModal}/review`, { rating, comment });
      Alert.alert('Gracias', 'Tu reseña ha sido enviada');
      setReviewModal(null);
      fetchMyAppointments();
    } catch (e) {
      Alert.alert('Error', 'No se pudo enviar la reseña');
    }
  };

  if (loading) return <View style={globalStyles.centered}><ActivityIndicator color={COLORS.primary} /></View>;

  return (
    <ScrollView style={globalStyles.container}>
      <Header />
      <View style={globalStyles.section}>
        <View style={{ backgroundColor: COLORS.card, padding: 20, borderRadius: 16, alignItems: 'center', marginBottom: 20 }}>
          <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{user?.full_name?.charAt(0)}</Text>
          </View>
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold' }}>{user?.full_name}</Text>
          <Text style={{ color: COLORS.textSecondary }}>@{user?.username}</Text>
          <TouchableOpacity style={{ marginTop: 15, padding: 10 }} onPress={logout}>
            <Text style={{ color: COLORS.error, fontWeight: 'bold' }}>CERRAR SESIÓN</Text>
          </TouchableOpacity>
        </View>

        <Text style={globalStyles.sectionTitle}>Mis Citas</Text>
        {appointments.map(a => (
          <View key={a.id} style={globalStyles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={globalStyles.cardTitle}>{a.service?.name}</Text>
                <Text style={{ color: COLORS.textSecondary }}>{new Date(a.start_time).toLocaleString()}</Text>
                <Text style={{ color: a.payment_status === 'pagado' ? COLORS.success : COLORS.warning, fontWeight: 'bold', fontSize: 10 }}>
                  {a.payment_status?.toUpperCase()}
                </Text>
              </View>
              <View style={{ gap: 5 }}>
                {a.payment_status === 'pendiente' && (
                  <TouchableOpacity style={{ backgroundColor: COLORS.success, padding: 8, borderRadius: 8 }} onPress={() => handlePay(a.id)}>
                    <Text style={{ fontSize: 10, fontWeight: 'bold' }}>PAGAR</Text>
                  </TouchableOpacity>
                )}
                {a.status !== 'cancelada' && (
                  <TouchableOpacity style={{ backgroundColor: COLORS.cardBorder, padding: 8, borderRadius: 8 }} onPress={() => setReviewModal(a.id)}>
                    <Text style={{ fontSize: 10, fontWeight: 'bold', color: COLORS.primary }}>RESEÑAR</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        ))}
      </View>

      <Modal visible={!!reviewModal} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: COLORS.card, padding: 25, borderRadius: 20 }}>
            <Text style={{ color: COLORS.primary, fontWeight: 'bold', fontSize: 18, marginBottom: 15 }}>Califica tu servicio</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
              {[1,2,3,4,5].map(i => (
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                  <Text style={{ fontSize: 30 }}>{rating >= i ? '⭐' : '☆'}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput 
              style={[globalStyles.input, { height: 80, textAlignVertical: 'top' }]} 
              placeholder="Deja un comentario..." 
              placeholderTextColor={COLORS.textSecondary}
              multiline
              value={comment}
              onChangeText={setComment}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <TouchableOpacity style={{ flex: 1, padding: 15 }} onPress={() => setReviewModal(null)}>
                <Text style={{ color: '#fff', textAlign: 'center' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, backgroundColor: COLORS.primary, padding: 15, borderRadius: 12 }} onPress={submitReview}>
                <Text style={{ color: '#000', fontWeight: 'bold', textAlign: 'center' }}>Enviar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default ProfileScreen;
