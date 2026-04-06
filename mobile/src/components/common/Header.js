import React from 'react';
import { View, Text } from 'react-native';
import { globalStyles } from '../../styles';

const Header = () => (
  <View style={globalStyles.header}>
    <Text style={globalStyles.title}>Barbería El Estilo</Text>
    <Text style={globalStyles.subtitle}>Tu mejor look, garantizado</Text>
  </View>
);

export default Header;
