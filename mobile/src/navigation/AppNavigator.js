import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { COLORS } from '../styles';

// Pantallas
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import PortfolioScreen from '../screens/PortfolioScreen';
import ProfileScreen from '../screens/ProfileScreen';
import StaffScreen from '../screens/StaffScreen';
import AdminScreen from '../screens/AdminScreen';

// Componentes
import Header from '../components/common/Header';
import TabBar from '../components/common/TabBar';
import BookingModal from '../components/common/BookingModal';

const AppNavigator = () => {
  const { token, user } = useAuth();
  const [currentView, setCurrentView] = useState(token ? 'home' : 'login');
  const [selectedService, setSelectedService] = useState(null);

  if (!token) {
    if (currentView === 'register') {
      return (
        <RegisterScreen 
          onSwitchToLogin={() => setCurrentView('login')} 
          onRegisterSuccess={() => setCurrentView('login')} 
        />
      );
    }
    return (
      <LoginScreen onSwitchToRegister={() => setCurrentView('register')} />
    );
  }

  const renderCurrentScreen = () => {
    switch (currentView) {
      case 'home': return <HomeScreen onSelectService={setSelectedService} />;
      case 'portfolio': return <PortfolioScreen />;
      case 'profile': return <ProfileScreen />;
      case 'staff': return <StaffScreen />;
      case 'admin': return <AdminScreen />;
      default: return <HomeScreen onSelectService={setSelectedService} />;
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <TabBar 
        currentView={currentView} 
        setView={setCurrentView} 
        user={user} 
      />

      <View style={{ flex: 1 }}>
        {renderCurrentScreen()}
      </View>
      
      <BookingModal 
        service={selectedService}
        visible={!!selectedService}
        onClose={() => setSelectedService(null)}
        onSuccess={() => setSelectedService(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
});

export default AppNavigator;
