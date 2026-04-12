import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../../styles';

const ErrorModal = ({ error, onClose }) => {
  return (
    <Modal visible={!!error} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.title}>¡Atención!</Text>
          <Text style={styles.message}>{error}</Text>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  content: { backgroundColor: COLORS.card, padding: 30, borderRadius: 24, width: '100%', alignItems: 'center', borderTopWidth: 4, borderTopColor: COLORS.error },
  title: { color: COLORS.error, fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  message: { color: '#fff', textAlign: 'center', marginBottom: 25, lineHeight: 22 },
  button: { backgroundColor: COLORS.cardBorder, paddingVertical: 12, paddingHorizontal: 40, borderRadius: 12 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});

export default ErrorModal;
