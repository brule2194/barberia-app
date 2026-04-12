import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({ username: '', password: '', full_name: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!formData.username || !formData.password || !formData.full_name || !formData.phone) {
      setError('Por favor completa todos los campos');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await axios.post(`${BASE_URL}/register`, { ...formData, role: 'cliente' });
      Alert.alert('Éxito', '¡Cuenta creada con éxito!');
      navigation.navigate('Login');
    } catch (e) {
      setError(e.response?.data?.detail || 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={globalStyles.container}>
        <Header />
        <View style={globalStyles.section}>
          <Text style={globalStyles.sectionTitle}>Crear Cuenta</Text>
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 20 }}>
            {error ? <Text style={{ color: COLORS.error, marginBottom: 15, textAlign: 'center' }}>{error}</Text> : null}
            
            <View style={{ marginBottom: 12 }}>
              <Text style={{ color: COLORS.textSecondary, marginBottom: 5, fontSize: 10, fontWeight: 'bold' }}>USUARIO</Text>
              <TextInput 
                style={globalStyles.input} 
                placeholder="Ej: pedro123" 
                placeholderTextColor={COLORS.textSecondary}
                value={formData.username} 
                onChangeText={t => setFormData({...formData, username: t})} 
                autoCapitalize="none"
              />
            </View>

            <View style={{ marginBottom: 12 }}>
              <Text style={{ color: COLORS.textSecondary, marginBottom: 5, fontSize: 10, fontWeight: 'bold' }}>NOMBRE COMPLETO</Text>
              <TextInput 
                style={globalStyles.input} 
                placeholder="Juan Pérez" 
                placeholderTextColor={COLORS.textSecondary}
                value={formData.full_name} 
                onChangeText={t => setFormData({...formData, full_name: t})} 
              />
            </View>

            <View style={{ marginBottom: 12 }}>
              <Text style={{ color: COLORS.textSecondary, marginBottom: 5, fontSize: 10, fontWeight: 'bold' }}>TELÉFONO</Text>
              <TextInput 
                style={globalStyles.input} 
                placeholder="1234567890" 
                placeholderTextColor={COLORS.textSecondary}
                keyboardType="phone-pad"
                value={formData.phone} 
                onChangeText={t => setFormData({...formData, phone: t})} 
              />
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text style={{ color: COLORS.textSecondary, marginBottom: 5, fontSize: 10, fontWeight: 'bold' }}>CONTRASEÑA</Text>
              <TextInput 
                style={globalStyles.input} 
                placeholder="••••••••" 
                placeholderTextColor={COLORS.textSecondary}
                secureTextEntry 
                value={formData.password} 
                onChangeText={t => setFormData({...formData, password: t})} 
              />
            </View>

            <TouchableOpacity style={globalStyles.primaryBtn} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#000" /> : <Text style={globalStyles.primaryBtnText}>REGISTRARSE</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={globalStyles.linkText}>¿Ya tienes cuenta? <Text style={globalStyles.linkBold}>Inicia Sesión</Text></Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RegisterScreen;
