import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { globalStyles, COLORS } from '../styles';
import Header from '../components/common/Header';

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Por favor completa todos los campos');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(username, password);
    } catch (e) {
      setError('Credenciales incorrectas o error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={globalStyles.container}>
        <Header />
        <View style={globalStyles.section}>
          <Text style={globalStyles.sectionTitle}>Iniciar Sesión</Text>
          <View style={{ backgroundColor: COLORS.card, borderRadius: 16, padding: 20 }}>
            {error ? <Text style={{ color: COLORS.error, marginBottom: 15, textAlign: 'center' }}>{error}</Text> : null}
            
            <View style={{ marginBottom: 15 }}>
              <Text style={{ color: COLORS.textSecondary, marginBottom: 5, fontSize: 12, fontWeight: 'bold' }}>USUARIO</Text>
              <TextInput
                style={globalStyles.input}
                placeholder="Ej: juan_perez"
                placeholderTextColor={COLORS.textSecondary}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text style={{ color: COLORS.textSecondary, marginBottom: 5, fontSize: 12, fontWeight: 'bold' }}>CONTRASEÑA</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextInput
                  style={[globalStyles.input, { flex: 1 }]}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.textSecondary}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity 
                  style={{ position: 'absolute', right: 12 }} 
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={{ fontSize: 18 }}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity 
              style={[globalStyles.primaryBtn, loading && { opacity: 0.6 }]} 
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#000" /> : <Text style={globalStyles.primaryBtnText}>Entrar</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={globalStyles.linkText}>¿No tienes cuenta? <Text style={globalStyles.linkBold}>Regístrate</Text></Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
