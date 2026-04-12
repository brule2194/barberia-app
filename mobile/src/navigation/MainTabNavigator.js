import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { COLORS, globalStyles } from '../styles';

// Pantallas
import HomeScreen from '../screens/HomeScreen';
import PortfolioScreen from '../screens/PortfolioScreen';
import ProfileScreen from '../screens/ProfileScreen';
import StaffScreen from '../screens/StaffScreen';
import AdminScreen from '../screens/AdminScreen';

// Componentes
import Header from '../components/common/Header';
import TabBar from '../components/common/TabBar';
import BookingModal from '../components/common/BookingModal';

const MainTabNavigator = () => {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState('home');
  const [selectedService, setSelectedService] = useState(null);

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
    <SafeAreaView style={globalStyles.safeArea} edges={['top']}>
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
});

export default MainTabNavigator;
