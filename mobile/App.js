import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, TextInput, Animated, RefreshControl,
  Modal, Platform, KeyboardAvoidingView
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from './src/config';

const COLORS = {
  primary: '#C5A059',
  background: '#1a1a1a',
  card: '#222',
  cardBorder: '#333',
  text: '#fff',
  textSecondary: '#aaa',
  success: '#27ae60',
  error: '#e74c3c',
  warning: '#f39c12',
  inputBg: '#2a2a2a',
};

export default function App() {
  const [view, setView] = useState('login');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [myAppointments, setMyAppointments] = useState([]);
  const [staffAppointments, setStaffAppointments] = useState([]);
  const [specialists, setSpecialists] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorModal, setErrorModal] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0));

  const [booking, setBooking] = useState({ client_name: '', client_phone: '', start_time: '', staff_id: null, errors: {} });
  const [authData, setAuthData] = useState({ username: '', password: '', full_name: '', phone: '', errors: {} });

  useEffect(() => {
    loadStoredSession();
    fetchServices();
    fetchSpecialists();
  }, []);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
      fetchMyAppointments();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
      // Ensure we go to login if no token
      if (view !== 'register') setView('login');
    }
  }, [token]);

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (token && user) {
      if (user.role === 'barbero' || user.role === 'estilista' || user.is_admin) {
        fetchStaffAppointments();
      }
      // Conectar WebSocket para notificaciones
      const wsUrl = BASE_URL.replace('http', 'ws') + `/ws/notifications/${user.id}`;
      const ws = new WebSocket(wsUrl);

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'NEW_APPOINTMENT') {
          Alert.alert('🔔 Nueva Cita', data.message);
          fetchStaffAppointments();
        }
      };

      return () => ws.close();
    }
  }, [token, user]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [view]);

  const loadStoredSession = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.log('Error loading session:', e);
    }
  };

  const saveSession = async (newToken, newUser) => {
    try {
      await AsyncStorage.setItem('token', newToken);
      await AsyncStorage.setItem('user', JSON.stringify(newUser));
    } catch (e) {
      console.log('Error saving session:', e);
    }
  };

  const clearSession = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    } catch (e) {
      console.log('Error clearing session:', e);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchServices(), fetchSpecialists(), token && fetchUserProfile(), token && fetchMyAppointments()]);
    setRefreshing(false);
  }, [token]);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/services`);
      setServices(response.data);
    } catch (error) {
      showError('Error', 'No se pudieron cargar los servicios');
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecialists = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/specialists`);
      setSpecialists(response.data);
    } catch (e) {}
  };

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/users/me`);
      setUser(response.data);
      await saveSession(token, response.data);
      if (view === 'login' || view === 'register') {
        if (response.data.role === 'barbero' || response.data.role === 'estilista') setView('staff');
        else setView('home');
      }
    } catch (e) {
      if (e.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const fetchMyAppointments = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/my-appointments`);
      setMyAppointments(response.data);
    } catch (e) {}
  };

  const fetchStaffAppointments = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/staff-appointments`);
      setStaffAppointments(response.data);
    } catch (e) {}
  };

  const showError = (title, message) => {
    setErrorModal({ title, message });
  };

  const validateLogin = () => {
    const errors = {};
    if (!authData.username.trim()) errors.username = 'Usuario requerido';
    if (!authData.password) errors.password = 'Contraseña requerida';
    setAuthData(prev => ({ ...prev, errors }));
    return Object.keys(errors).length === 0;
  };

  const validateRegister = () => {
    const errors = {};
    if (!authData.username.trim()) errors.username = 'Usuario requerido';
    else if (authData.username.length < 3) errors.username = 'Mínimo 3 caracteres';
    if (!authData.password) errors.password = 'Contraseña requerida';
    else if (authData.password.length < 4) errors.password = 'Mínimo 4 caracteres';
    if (!authData.full_name.trim()) errors.full_name = 'Nombre requerido';
    if (!authData.phone.trim()) errors.phone = 'Teléfono requerido';
    else if (!/^\d{10}$/.test(authData.phone.replace(/\D/g, ''))) errors.phone = 'Teléfono inválido (10 dígitos)';
    setAuthData(prev => ({ ...prev, errors }));
    return Object.keys(errors).length === 0;
  };

  const validateBooking = () => {
    const errors = {};
    if (!booking.client_name.trim()) errors.client_name = 'Nombre requerido';
    if (!booking.client_phone.trim()) errors.client_phone = 'Teléfono requerido';
    if (!booking.start_time.trim()) errors.start_time = 'Fecha y hora requerida';
    else {
      const dateRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;
      if (!dateRegex.test(booking.start_time)) errors.start_time = 'Formato: YYYY-MM-DD HH:MM';
    }
    setBooking(prev => ({ ...prev, errors }));
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateLogin()) return;
    setSubmitting(true);
    try {
      const params = new URLSearchParams();
      params.append('username', authData.username);
      params.append('password', authData.password);
      const response = await axios.post(`${BASE_URL}/login`, params);
      const newToken = response.data.access_token;
      setToken(newToken);
      setAuthData({ username: '', password: '', full_name: '', phone: '', errors: {} });
    } catch (error) {
      showError('Error de acceso', 'Usuario o contraseña incorrectos');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async () => {
    if (!validateRegister()) return;
    setSubmitting(true);
    try {
      await axios.post(`${BASE_URL}/register`, {
        username: authData.username,
        password: authData.password,
        full_name: authData.full_name,
        phone: authData.phone,
        role: 'cliente'
      });
      Alert.alert('Éxito', 'Cuenta creada. Ahora puedes iniciar sesión.');
      setView('login');
      setAuthData({ username: '', password: '', full_name: '', phone: '', errors: {} });
    } catch (error) {
      showError('Error', error.response?.data?.detail || 'No se pudo crear la cuenta');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBooking = async () => {
    if (!token) {
      Alert.alert('Sesión requerida', 'Debes iniciar sesión para reservar.', [{ text: 'Entrar', onPress: () => setView('login') }]);
      return;
    }
    if (!validateBooking()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...booking,
        service_id: selectedService.id,
        staff_id: booking.staff_id,
        start_time: new Date(booking.start_time).toISOString()
      };
      await axios.post(`${BASE_URL}/appointments`, payload);
      Alert.alert('Éxito', '¡Cita agendada correctamente! Te esperamos.');
      setSelectedService(null);
      setView('profile');
      setBooking({ client_name: user?.full_name || '', client_phone: user?.phone || '', start_time: '', staff_id: null, errors: {} });
      fetchMyAppointments();
    } catch (error) {
      showError('Error', error.response?.data?.detail || 'Horario no disponible');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await clearSession();
    setToken(null);
    setUser(null);
    setView('home');
    setMyAppointments([]);
    setStaffAppointments([]);
    setAuthData({ username: '', password: '', full_name: '', phone: '', errors: {} });
  };

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleString('es-MX', {
        weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
      });
    } catch { return dateStr; }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completada': return COLORS.success;
      case 'cancelada': return COLORS.error;
      case 'pendiente': return COLORS.warning;
      default: return COLORS.textSecondary;
    }
  };

  const renderLoading = () => (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.loadingText}>Cargando...</Text>
    </View>
  );

  const renderErrorModal = () => (
    <Modal visible={!!errorModal} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{errorModal?.title}</Text>
          <Text style={styles.modalMessage}>{errorModal?.message}</Text>
          <TouchableOpacity style={styles.modalBtn} onPress={() => setErrorModal(null)}>
            <Text style={styles.modalBtnText}>Aceptar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderInput = (placeholder, value, onChange, error, options = {}) => (
    <View style={styles.inputContainer}>
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSecondary}
        value={value}
        onChangeText={onChange}
        {...options}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );

  const renderHome = () => (
    <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
      <Text style={styles.sectionTitle}>Nuestros Servicios</Text>
      {services.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No hay servicios disponibles</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchServices}>
            <Text style={styles.retryBtnText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        services.map(s => (
          <TouchableOpacity key={s.id} style={styles.card} onPress={() => setSelectedService(s)} activeOpacity={0.7}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{s.name}</Text>
              <View style={styles.priceTag}>
                <Text style={styles.cardPrice}>${s.price}</Text>
              </View>
            </View>
            <Text style={styles.cardDesc}>{s.description}</Text>
            <View style={styles.bookBtn}>
              <Text style={styles.bookBtnText}>Reservar</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </Animated.View>
  );

  const renderStaffAgenda = () => (
    <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Mi Agenda de Trabajo</Text>
        <TouchableOpacity onPress={fetchStaffAppointments}>
          <Text style={styles.refreshText}>Actualizar</Text>
        </TouchableOpacity>
      </View>
      {staffAppointments.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyText}>No tienes citas asignadas</Text>
        </View>
      ) : (
        staffAppointments.map(a => (
          <View key={a.id} style={[styles.card, styles.agendaCard]}>
            <View style={styles.agendaHeader}>
              <Text style={styles.agendaTime}>{formatDate(a.start_time)}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(a.status) }]}>
                <Text style={styles.statusText}>{a.status}</Text>
              </View>
            </View>
            <Text style={styles.cardTitle}>{a.client_name}</Text>
            <Text style={styles.cardDesc}>{a.service?.name}</Text>
            <Text style={styles.cardDesc}>📞 {a.client_phone}</Text>
          </View>
        ))
      )}
    </Animated.View>
  );

  const renderProfile = () => (
    <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
      <Text style={styles.sectionTitle}>Mi Perfil</Text>
      {user && (
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.full_name?.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.profileName}>{user.full_name}</Text>
          <View style={styles.profileInfo}>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Usuario</Text><Text style={styles.infoValue}>@{user.username}</Text></View>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Teléfono</Text><Text style={styles.infoValue}>{user.phone}</Text></View>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Rol</Text><Text style={[styles.infoValue, styles.roleBadge]}>{user.role}</Text></View>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.sectionDivider} />
      <Text style={[styles.sectionTitle, { fontSize: 18 }]}>Mis Citas</Text>
      {myAppointments.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>No tienes citas agendadas</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => setView('home')}>
            <Text style={styles.primaryBtnText}>Ver Servicios</Text>
          </TouchableOpacity>
        </View>
      ) : (
        myAppointments.map(a => (
          <View key={a.id} style={styles.card}>
            <View style={styles.appointmentHeader}>
              <Text style={styles.cardTitle}>{a.service?.name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(a.status) }]}>
                <Text style={styles.statusText}>{a.status}</Text>
              </View>
            </View>
            <Text style={styles.cardDesc}>📅 {formatDate(a.start_time)}</Text>
          </View>
        ))
      )}
    </Animated.View>
  );

  const renderLogin = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
        <Text style={styles.sectionTitle}>Iniciar Sesión</Text>
        <View style={styles.formCard}>
          {renderInput('Usuario', authData.username, t => setAuthData({ ...authData, username: t }), authData.errors.username)}
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, authData.errors.password && styles.inputError, { flex: 1 }]}
              placeholder="Contraseña"
              placeholderTextColor={COLORS.textSecondary}
              secureTextEntry={!showPassword}
              value={authData.password}
              onChangeText={t => setAuthData({ ...authData, password: t })}
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>
          {authData.errors.password && <Text style={styles.errorText}>{authData.errors.password}</Text>}
          <TouchableOpacity style={[styles.primaryBtn, submitting && styles.btnDisabled]} onPress={handleLogin} disabled={submitting}>
            {submitting ? <ActivityIndicator color="#000" /> : <Text style={styles.primaryBtnText}>Entrar</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setView('register')}>
            <Text style={styles.linkText}>¿No tienes cuenta? <Text style={styles.linkBold}>Regístrate</Text></Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );

  const renderRegister = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
        <Text style={styles.sectionTitle}>Crear Cuenta</Text>
        <View style={styles.formCard}>
          {renderInput('Usuario', authData.username, t => setAuthData({ ...authData, username: t }), authData.errors.username)}
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, authData.errors.password && styles.inputError, { flex: 1 }]}
              placeholder="Contraseña"
              placeholderTextColor={COLORS.textSecondary}
              secureTextEntry={!showPassword}
              value={authData.password}
              onChangeText={t => setAuthData({ ...authData, password: t })}
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>
          {authData.errors.password && <Text style={styles.errorText}>{authData.errors.password}</Text>}
          {renderInput('Nombre Completo', authData.full_name, t => setAuthData({ ...authData, full_name: t }), authData.errors.full_name)}
          {renderInput('Teléfono', authData.phone, t => setAuthData({ ...authData, phone: t }), authData.errors.phone, { keyboardType: 'phone-pad' })}
          <TouchableOpacity style={[styles.primaryBtn, submitting && styles.btnDisabled]} onPress={handleRegister} disabled={submitting}>
            {submitting ? <ActivityIndicator color="#000" /> : <Text style={styles.primaryBtnText}>Registrarse</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setView('login')}>
            <Text style={styles.linkText}>¿Ya tienes cuenta? <Text style={styles.linkBold}>Entrar</Text></Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );

  const renderBookingModal = () => (
    <Modal visible={!!selectedService} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.bookingModal}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.bookingTitle}>Reservar</Text>
            <Text style={styles.bookingService}>{selectedService?.name}</Text>
            <Text style={styles.bookingPrice}>${selectedService?.price}</Text>

            {!token ? (
              <View style={styles.loginPrompt}>
                <Text style={styles.loginPromptText}>Para agendar tu cita primero debes iniciar sesión o registrarte.</Text>
                <TouchableOpacity style={styles.primaryBtn} onPress={() => { setSelectedService(null); setView('login'); }}>
                  <Text style={styles.primaryBtnText}>Iniciar Sesión</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setSelectedService(null); setView('register'); }}>
                  <Text style={styles.linkText}>¿No tienes cuenta? <Text style={styles.linkBold}>Regístrate</Text></Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {renderInput('Tu Nombre', booking.client_name, t => setBooking({ ...booking, client_name: t, errors: { ...booking.errors, client_name: '' } }), booking.errors.client_name)}
                {renderInput('Tu Teléfono', booking.client_phone, t => setBooking({ ...booking, client_phone: t, errors: { ...booking.errors, client_phone: '' } }), booking.errors.client_phone, { keyboardType: 'phone-pad' })}
                {renderInput('Fecha y Hora (YYYY-MM-DD HH:MM)', booking.start_time, t => setBooking({ ...booking, start_time: t, errors: { ...booking.errors, start_time: '' } }), booking.errors.start_time)}

                <Text style={styles.specialistLabel}>¿Con quién prefieres?</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.specialistScroll}>
                  <TouchableOpacity style={[styles.miniCard, !booking.staff_id && styles.activeMiniCard]} onPress={() => setBooking({ ...booking, staff_id: null })}>
                    <Text style={[!booking.staff_id ? styles.activeMiniText : styles.miniCardText]}>Cualquiera</Text>
                  </TouchableOpacity>
                  {specialists.map(s => (
                    <TouchableOpacity key={s.id} style={[styles.miniCard, booking.staff_id === s.id && styles.activeMiniCard]} onPress={() => setBooking({ ...booking, staff_id: s.id })}>
                      <Text style={[styles.miniCardText, booking.staff_id === s.id && styles.activeMiniText]}>{s.full_name}</Text>
                      <Text style={[styles.miniCardRole, booking.staff_id === s.id && styles.activeMiniRole]}>{s.role}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={() => { setSelectedService(null); setBooking({ ...booking, errors: {} }); }}>
                    <Text style={styles.cancelBtnText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.confirmBtn, submitting && styles.btnDisabled]} onPress={handleBooking} disabled={submitting}>
                    {submitting ? <ActivityIndicator color="#000" /> : <Text style={styles.confirmBtnText}>Confirmar</Text>}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  if (loading) return renderLoading();

  if (!token) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Barbería El Estilo</Text>
          <Text style={styles.subtitle}>Tu mejor look, garantizado</Text>
        </View>
        <ScrollView style={styles.scrollView}>
          {view === 'register' ? renderRegister() : renderLogin()}
        </ScrollView>
        {renderErrorModal()}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Barbería El Estilo</Text>
        <Text style={styles.subtitle}>Tu mejor look, garantizado</Text>
      </View>

      <View style={styles.topTabBar}>
        <TouchableOpacity style={[styles.tabItem, view === 'home' && styles.activeTab]} onPress={() => setView('home')}>
          <Text style={[styles.tabText, view === 'home' && styles.activeTabText]}>Servicios</Text>
        </TouchableOpacity>

        <>
          {user?.role === 'cliente' && (
            <TouchableOpacity style={[styles.tabItem, view === 'profile' && styles.activeTab]} onPress={() => setView('profile')}>
              <Text style={[styles.tabText, view === 'profile' && styles.activeTabText]}>Mis Citas</Text>
            </TouchableOpacity>
          )}
          {(user?.role === 'barbero' || user?.role === 'estilista') && (
            <TouchableOpacity style={[styles.tabItem, view === 'staff' && styles.activeTab]} onPress={() => setView('staff')}>
              <Text style={[styles.tabText, view === 'staff' && styles.activeTabText]}>Mi Agenda</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.tabItem} onPress={handleLogout}>
            <Text style={styles.tabText}>Salir</Text>
          </TouchableOpacity>
        </>
      </View>

      <ScrollView style={styles.scrollView} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} colors={[COLORS.primary]} />}>
        {view === 'home' && renderHome()}
        {view === 'profile' && renderProfile()}
        {view === 'staff' && renderStaffAgenda()}
      </ScrollView>

      {renderBookingModal()}
      {renderErrorModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollView: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { color: COLORS.text, marginTop: 10, fontSize: 16 },

  header: { paddingTop: Platform.OS === 'ios' ? 60 : 50, paddingBottom: 20, alignItems: 'center', backgroundColor: COLORS.card, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 1 },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },

  topTabBar: { flexDirection: 'row', backgroundColor: COLORS.card, paddingHorizontal: 15, paddingVertical: 12, gap: 8 },
  tabItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 20, backgroundColor: COLORS.background },
  activeTab: { backgroundColor: COLORS.primary },
  tabText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 13 },
  activeTabText: { color: '#000', fontWeight: 'bold' },

  section: { padding: 20, paddingBottom: 40 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.primary, marginBottom: 15 },
  sectionDivider: { height: 1, backgroundColor: COLORS.cardBorder, marginVertical: 20 },
  refreshText: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },

  card: { backgroundColor: COLORS.card, padding: 18, borderRadius: 12, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  cardPrice: { fontSize: 18, color: COLORS.text, fontWeight: 'bold' },
  cardDesc: { color: COLORS.textSecondary, marginTop: 4, fontSize: 14 },
  priceTag: { backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 15 },
  bookBtn: { marginTop: 12, backgroundColor: COLORS.cardBorder, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  bookBtnText: { color: COLORS.primary, fontWeight: '600', fontSize: 13 },

  agendaCard: { borderLeftColor: COLORS.success },
  agendaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  agendaTime: { color: COLORS.text, fontSize: 13, fontWeight: '600' },

  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  statusText: { color: '#fff', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },

  profileCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 24, alignItems: 'center' },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { fontSize: 32, fontWeight: 'bold', color: '#000' },
  profileName: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 16 },
  profileInfo: { width: '100%' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.cardBorder },
  infoLabel: { color: COLORS.textSecondary },
  infoValue: { color: COLORS.text, fontWeight: '600' },
  roleBadge: { color: COLORS.primary, textTransform: 'capitalize' },
  logoutBtn: { marginTop: 20, backgroundColor: COLORS.error, paddingVertical: 12, paddingHorizontal: 40, borderRadius: 25 },
  logoutBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },

  formCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 20 },
  inputContainer: { marginBottom: 5 },
  input: { backgroundColor: COLORS.inputBg, color: COLORS.text, padding: 14, borderRadius: 10, fontSize: 15, borderWidth: 1, borderColor: COLORS.cardBorder },
  inputError: { borderColor: COLORS.error },
  errorText: { color: COLORS.error, fontSize: 12, marginTop: 4, marginBottom: 10 },
  passwordContainer: { flexDirection: 'row', alignItems: 'center' },
  eyeBtn: { position: 'absolute', right: 12, top: 12, zIndex: 1 },
  eyeText: { fontSize: 18 },

  primaryBtn: { backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 10, marginBottom: 15 },
  primaryBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  btnDisabled: { opacity: 0.6 },

  linkText: { color: COLORS.textSecondary, textAlign: 'center', marginTop: 5 },
  linkBold: { color: COLORS.primary, fontWeight: 'bold' },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 10 },
  emptyText: { color: COLORS.textSecondary, fontSize: 16, marginBottom: 15 },
  retryBtn: { paddingVertical: 10, paddingHorizontal: 20, borderWidth: 1, borderColor: COLORS.primary, borderRadius: 20 },
  retryBtnText: { color: COLORS.primary, fontWeight: '600' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  bookingModal: { backgroundColor: COLORS.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  bookingTitle: { fontSize: 14, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 2 },
  bookingService: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary, marginVertical: 4 },
  bookingPrice: { fontSize: 18, color: COLORS.text, marginBottom: 20 },

  specialistLabel: { color: COLORS.primary, marginBottom: 10, fontWeight: 'bold', fontSize: 15 },
  specialistScroll: { marginBottom: 20 },
  miniCard: { backgroundColor: COLORS.card, padding: 12, borderRadius: 12, marginRight: 10, borderWidth: 1, borderColor: COLORS.cardBorder, alignItems: 'center', minWidth: 90 },
  activeMiniCard: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  miniCardText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  miniCardRole: { color: COLORS.textSecondary, fontSize: 10, marginTop: 2 },
  activeMiniText: { color: '#000', fontWeight: 'bold' },
  activeMiniRole: { color: '#555' },

  loginPrompt: { alignItems: 'center', paddingVertical: 20 },
  loginPromptText: { color: COLORS.textSecondary, textAlign: 'center', marginBottom: 20 },

  btnRow: { flexDirection: 'row', gap: 12, marginTop: 10 },
  cancelBtn: { flex: 1, backgroundColor: COLORS.cardBorder, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  cancelBtnText: { color: COLORS.text, fontWeight: 'bold' },
  confirmBtn: { flex: 1, backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  confirmBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },

  modalContent: { backgroundColor: COLORS.card, borderRadius: 16, padding: 24, margin: 30, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary, marginBottom: 10 },
  modalMessage: { color: COLORS.text, textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  modalBtn: { backgroundColor: COLORS.primary, paddingVertical: 12, paddingHorizontal: 40, borderRadius: 25 },
  modalBtnText: { color: '#000', fontWeight: 'bold' },
});
