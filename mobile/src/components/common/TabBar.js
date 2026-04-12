import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../styles';

const TabBar = ({ currentView, setView, user }) => {
  const tabs = [
    { id: 'home', label: 'Turnos', icon: 'calendar' },
    { id: 'portfolio', label: 'Fotos', icon: 'images' },
    { id: 'profile', label: 'Mío', icon: 'person' },
  ];

  if (user?.role === 'barbero' || user?.role === 'estilista' || user?.is_admin) {
    tabs.push({ id: 'staff', label: 'Agenda', icon: 'list' });
  }

  if (user?.is_admin) {
    tabs.push({ id: 'admin', label: 'Admin', icon: 'stats-chart' });
  }

  return (
    <View style={styles.topTabBar}>
      {tabs.map((tab) => (
        <TouchableOpacity 
          key={tab.id}
          style={[styles.tabItem, currentView === tab.id && styles.activeTab]} 
          onPress={() => setView(tab.id)}
        >
          <Ionicons 
            name={currentView === tab.id ? tab.icon : `${tab.icon}-outline`} 
            size={18} 
            color={currentView === tab.id ? '#000' : COLORS.textSecondary} 
          />
          <Text style={[styles.tabText, currentView === tab.id && styles.activeTabText]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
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
    backgroundColor: COLORS.background,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 2
  },
  activeTab: { 
    backgroundColor: COLORS.primary 
  },
  tabText: { 
    color: COLORS.textSecondary, 
    fontWeight: 'bold', 
    fontSize: 9,
    textTransform: 'uppercase'
  },
  activeTabText: { 
    color: '#000', 
  },
});

export default TabBar;
