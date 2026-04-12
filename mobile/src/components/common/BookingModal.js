import React, { useState, useEffect } from 'react';
import { View, Text, Modal, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, StyleSheet, Platform } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BASE_URL } from '../../config';
import { globalStyles, COLORS } from '../../styles';
import { useAuth } from '../../hooks/useAuth';

const BookingModal = ({ service, visible, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [specialists, setSpecialists] = useState([]);
  const [formData, setFormData] = useState({ client_name: '', client_phone: '', staff_id: null });
  
  // Estados para fecha y hora
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [mode, setMode] = useState('date'); // 'date' o 'time'

  useEffect(() => {
    if (visible && user) {
      setFormData(prev => ({
        ...prev,
        client_name: user.full_name || user.username,
        client_phone: user.phone || ''
      }));
      axios.get(`${BASE_URL}/specialists`).then(res => setSpecialists(res.data)).catch(() => {});
    }
  }, [visible, user]);

  const onChangeDate = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowPicker(Platform.OS === 'ios'); // En iOS se queda abierto, en Android se cierra solo
    setDate(currentDate);

    // Lógica para Android: si eligió fecha, ahora mostrar hora
    if (Platform.OS === 'android' && mode === 'date' && event.type === 'set') {
      setTimeout(() => {
        setMode('time');
        setShowPicker(true);
      }, 100);
    }
  };

  const showDatePicker = () => {
    setMode('date');
    setShowPicker(true);
  };

  const handleBooking = async () => {
    if (!formData.client_name || !formData.client_phone) {
      Alert.alert('¡Opps!', 'Por favor completa tu nombre y teléfono');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/appointments`, { 
        ...formData, 
        service_id: service.id,
        start_time: date.toISOString() 
      });
      Alert.alert('✨ ¡Éxito!', 'Tu cita ha sido agendada correctamente');
      onSuccess();
    } catch (e) {
      const msg = e.response?.data?.detail || 'No se pudo reservar. Verifica el horario.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  // Formatear fecha para mostrar al usuario
  const formatDisplayDate = () => {
    return date.toLocaleString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'short', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <View style={styles.header}>
              <View style={styles.iconCircle}>
                <Ionicons name="calendar" size={30} color={COLORS.primary} />
              </View>
              <Text style={styles.title}>Agendar Cita</Text>
              <Text style={styles.serviceName}>{service?.name}</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>TU NOMBRE</Text>
                <TextInput 
                  style={globalStyles.input} 
                  value={formData.client_name}
                  onChangeText={t => setFormData({ ...formData, client_name: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>WHATSAPP</Text>
                <TextInput 
                  style={globalStyles.input} 
                  keyboardType="phone-pad"
                  value={formData.client_phone}
                  onChangeText={t => setFormData({ ...formData, client_phone: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>FECHA Y HORA</Text>
                <TouchableOpacity style={styles.dateSelector} onPress={showDatePicker}>
                  <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.dateValue}>{formatDisplayDate()}</Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              {showPicker && (
                <DateTimePicker
                  value={date}
                  mode={mode}
                  is24Hour={true}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onChangeDate}
                  minimumDate={new Date()}
                  textColor={COLORS.text}
                />
              )}

              <Text style={styles.label}>¿CON QUIÉN PREFIERES?</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.staffScroll}>
                <TouchableOpacity 
                  style={[styles.staffCard, !formData.staff_id && styles.staffCardActive]}
                  onPress={() => setFormData({ ...formData, staff_id: null })}
                >
                  <Ionicons name="people" size={20} color={!formData.staff_id ? '#000' : COLORS.primary} />
                  <Text style={[styles.staffName, !formData.staff_id && styles.staffNameActive]}>Cualquiera</Text>
                </TouchableOpacity>
                {specialists.map(s => (
                  <TouchableOpacity 
                    key={s.id} 
                    style={[styles.staffCard, formData.staff_id === s.id && styles.staffCardActive]}
                    onPress={() => setFormData({ ...formData, staff_id: s.id })}
                  >
                    <Ionicons name="person" size={20} color={formData.staff_id === s.id ? '#000' : COLORS.primary} />
                    <Text style={[styles.staffName, formData.staff_id === s.id && styles.staffNameActive]}>{s.full_name.split(' ')[0]}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.footer}>
                <TouchableOpacity style={styles.backBtn} onPress={onClose}>
                  <Text style={styles.backBtnText}>CANCELAR</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.confirmBtn} 
                  onPress={handleBooking}
                  disabled={loading}
                >
                  {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.confirmBtnText}>CONFIRMAR TURNO</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 25,
    paddingTop: 30,
    maxHeight: '95%',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(197,160,89,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  serviceName: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 5,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginLeft: 5,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    gap: 12,
  },
  dateValue: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  staffScroll: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  staffCard: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 15,
    marginRight: 12,
    alignItems: 'center',
    gap: 5,
    minWidth: 100,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  staffCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  staffName: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 12,
  },
  staffNameActive: {
    color: '#000',
  },
  footer: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 20,
  },
  backBtn: {
    flex: 1,
    paddingVertical: 18,
    alignItems: 'center',
  },
  backBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  confirmBtn: {
    flex: 2,
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 14,
  },
});

export default BookingModal;
