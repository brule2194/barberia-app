import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, Alert, TextInput, StyleSheet } from 'react-native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { BASE_URL } from '../config';
import { globalStyles, COLORS } from '../styles';

const StaffScreen = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);

  useEffect(() => {
    fetchStaffAppointments();
  }, []);

  const fetchStaffAppointments = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/staff-appointments`);
      setAppointments(response.data);
    } catch (e) {
      if (e.response?.status === 403) {
        Alert.alert('Acceso Denegado', 'Esta zona es solo para barberos y estilistas habilitados por el administrador.');
      } else {
        console.error('Error al cargar citas:', e);
      }
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos acceso a la cámara');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const handleUpload = async () => {
    if (!description || !image) {
      Alert.alert('Error', 'Selecciona una imagen y añade una descripción');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    
    const uriParts = image.uri.split('.');
    const fileType = uriParts[uriParts.length - 1];

    formData.append('file', {
      uri: image.uri,
      name: `photo.${fileType}`,
      type: `image/${fileType}`,
    });
    formData.append('description', description);

    try {
      await axios.post(`${BASE_URL}/portfolio/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      Alert.alert('Éxito', '¡Obra de arte publicada!');
      setImage(null);
      setDescription('');
    } catch (e) {
      Alert.alert('Error', 'No se pudo subir la imagen');
    } finally {
      setUploading(false);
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
        <Text style={globalStyles.sectionTitle}>Publicar Trabajo</Text>
        <View style={styles.uploadCard}>
          
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.iconBtn} onPress={pickImage}>
              <Ionicons name="images" size={24} color={COLORS.primary} />
              <Text style={styles.iconBtnText}>GALERÍA</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={takePhoto}>
              <Ionicons name="camera" size={24} color={COLORS.primary} />
              <Text style={styles.iconBtnText}>CÁMARA</Text>
            </TouchableOpacity>
          </View>

          {image && (
            <View style={styles.previewContainer}>
              <Image source={{ uri: image.uri }} style={styles.previewImage} />
              <TouchableOpacity onPress={() => setImage(null)} style={styles.removeBtn}>
                <Ionicons name="close-circle" size={24} color={COLORS.error} />
                <Text style={{ color: COLORS.error, fontSize: 10, fontWeight: 'bold' }}>QUITAR</Text>
              </TouchableOpacity>
            </View>
          )}

          <TextInput 
            style={[globalStyles.input, { marginBottom: 15, fontSize: 14 }]} 
            placeholder="¿Qué corte hiciste?" 
            placeholderTextColor={COLORS.textSecondary}
            value={description}
            onChangeText={setDescription}
          />
          
          <TouchableOpacity 
            style={[globalStyles.primaryBtn, { marginBottom: 0 }]} 
            onPress={handleUpload}
            disabled={uploading}
          >
            {uploading ? <ActivityIndicator color="#000" /> : <Text style={globalStyles.primaryBtnText}>PUBLICAR TRABAJO</Text>}
          </TouchableOpacity>
        </View>

        <Text style={globalStyles.sectionTitle}>Mi Agenda Próxima</Text>
        {appointments.map(a => (
          <View key={a.id} style={[globalStyles.card, a.is_new && styles.newApptCard]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={styles.clientName}>{a.client_name}</Text>
                <Text style={styles.serviceName}>{a.service?.name}</Text>
                <View style={styles.timeRow}>
                  <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.timeText}>
                    {new Date(a.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hrs
                  </Text>
                </View>
              </View>
              {a.is_new && (
                <TouchableOpacity 
                  style={styles.okBtn}
                  onPress={() => markAsViewed(a.id)}
                >
                  <Text style={styles.okBtnText}>OK</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
        {appointments.length === 0 && (
          <Text style={styles.emptyText}>Sin citas programadas</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  uploadCard: {
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 25,
    marginBottom: 30,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  iconBtn: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  iconBtnText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: 'bold',
  },
  previewContainer: {
    marginBottom: 20,
    alignItems: 'center',
    borderRadius: 15,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 200,
  },
  removeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 5,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  newApptCard: {
    borderColor: COLORS.success,
    borderLeftWidth: 10,
  },
  clientName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  serviceName: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginVertical: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  timeText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  okBtn: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: 'center',
  },
  okBtnText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyText: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
    fontStyle: 'italic',
  },
});

export default StaffScreen;
