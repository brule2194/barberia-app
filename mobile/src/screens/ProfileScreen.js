import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput, StyleSheet } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import { useAuth } from '../hooks/useAuth';

const ProfileScreen = () => {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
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
      Alert.alert('Éxito', 'Pago procesado correctamente');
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
      <View style={globalStyles.section}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.full_name?.charAt(0)}</Text>
          </View>
          <Text style={styles.userName}>{user?.full_name}</Text>
          <Text style={styles.userHandle}>@{user?.username}</Text>
          
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
            <Text style={styles.logoutText}>CERRAR SESIÓN</Text>
          </TouchableOpacity>
        </View>

        <Text style={globalStyles.sectionTitle}>Mis Citas</Text>
        {appointments.map(a => (
          <View key={a.id} style={styles.apptCard}>
            <View style={styles.apptMain}>
              <View>
                <Text style={styles.serviceName}>{a.service?.name}</Text>
                <Text style={styles.dateText}>
                  <Ionicons name="calendar-outline" size={12} /> {new Date(a.start_time).toLocaleDateString()}
                </Text>
                <Text style={styles.dateText}>
                  <Ionicons name="time-outline" size={12} /> {new Date(a.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
              <View style={[styles.statusBadge, a.payment_status === 'pagado' ? styles.paidBadge : styles.pendingBadge]}>
                <Text style={styles.statusText}>{a.payment_status?.toUpperCase()}</Text>
              </View>
            </View>
            
            <View style={styles.actions}>
              {a.payment_status === 'pendiente' && a.status !== 'cancelada' && (
                <TouchableOpacity style={styles.payBtn} onPress={() => handlePay(a.id)}>
                  <Text style={styles.payBtnText}>PAGAR</Text>
                </TouchableOpacity>
              )}
              {a.status !== 'cancelada' && (
                <TouchableOpacity style={styles.reviewBtn} onPress={() => setReviewModal(a.id)}>
                  <Ionicons name="star" size={14} color={COLORS.primary} />
                  <Text style={styles.reviewBtnText}>RESEÑAR</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>

      <Modal visible={!!reviewModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Califica el servicio</Text>
            <View style={styles.starsRow}>
              {[1,2,3,4,5].map(i => (
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                  <Ionicons name={rating >= i ? "star" : "star-outline"} size={40} color={COLORS.primary} />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput 
              style={[globalStyles.input, styles.textArea]} 
              placeholder="¿Qué te pareció?" 
              placeholderTextColor={COLORS.textSecondary}
              multiline
              value={comment}
              onChangeText={setComment}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setReviewModal(null)}>
                <Text style={styles.cancelBtnText}>CANCELAR</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={submitReview}>
                <Text style={styles.submitBtnText}>ENVIAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  profileHeader: {
    backgroundColor: COLORS.card,
    padding: 30,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 30,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#000',
  },
  userName: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  userHandle: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 20,
  },
  roleText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '900',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,82,82,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  logoutText: {
    color: COLORS.error,
    fontWeight: 'bold',
    fontSize: 12,
  },
  apptCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  apptMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  serviceName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  dateText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paidBadge: { backgroundColor: 'rgba(76,175,80,0.1)' },
  pendingBadge: { backgroundColor: 'rgba(255,193,7,0.1)' },
  statusText: { fontSize: 10, fontWeight: '900', color: '#fff' },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  payBtn: {
    flex: 1,
    backgroundColor: COLORS.success,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  payBtnText: { color: '#000', fontWeight: '900', fontSize: 12 },
  reviewBtn: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  reviewBtnText: { color: COLORS.primary, fontWeight: '900', fontSize: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.card,
    padding: 30,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  modalTitle: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 25,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 25,
  },
  cancelBtn: { flex: 1, paddingVertical: 15, alignItems: 'center' },
  cancelBtnText: { color: '#fff', fontWeight: 'bold' },
  submitBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  submitBtnText: { color: '#000', fontWeight: 'bold' },
});

export default ProfileScreen;
