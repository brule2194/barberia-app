import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../../styles';

const TabBar = ({ currentView, setView, user }) => {
  return (
    <View style={styles.topTabBar}>
      <TouchableOpacity style={[styles.tabItem, currentView === 'home' && styles.activeTab]} onPress={() => setView('home')}>
        <Text style={[styles.tabText, currentView === 'home' && styles.activeTabText]}>Turnos</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.tabItem, currentView === 'portfolio' && styles.activeTab]} onPress={() => setView('portfolio')}>
        <Text style={[styles.tabText, currentView === 'portfolio' && styles.activeTabText]}>Fotos</Text>
      </TouchableOpacity>

      {user?.role === 'cliente' && (
        <TouchableOpacity style={[styles.tabItem, currentView === 'profile' && styles.activeTab]} onPress={() => setView('profile')}>
          <Text style={[styles.tabText, currentView === 'profile' && styles.activeTabText]}>Mío</Text>
        </TouchableOpacity>
      )}

      {(user?.role === 'barbero' || user?.role === 'estilista' || user?.is_admin) && (
        <TouchableOpacity style={[styles.tabItem, currentView === 'staff' && styles.activeTab]} onPress={() => setView('staff')}>
          <Text style={[styles.tabText, currentView === 'staff' && styles.activeTabText]}>Agenda</Text>
        </TouchableOpacity>
      )}

      {user?.is_admin && (
        <TouchableOpacity style={[styles.tabItem, currentView === 'admin' && styles.activeTab]} onPress={() => setView('admin')}>
          <Text style={[styles.tabText, currentView === 'admin' && styles.activeTabText]}>Admin</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  topTabBar: { 
    flexDirection: 'row', 
    backgroundColor: COLORS.card, 
    paddingHorizontal: 10, 
    paddingVertical: 10, 
    gap: 5,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder
  },
  tabItem: { 
    flex: 1, 
    paddingVertical: 8, 
    alignItems: 'center', 
    borderRadius: 12, 
    backgroundColor: COLORS.background 
  },
  activeTab: { backgroundColor: COLORS.primary },
  tabText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 11 },
  activeTabText: { color: '#000', fontWeight: 'bold' },
});

export default TabBar;
