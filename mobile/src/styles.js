import { StyleSheet, Platform } from 'react-native';

export const COLORS = {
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

export const globalStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollView: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 50, paddingBottom: 20, alignItems: 'center', backgroundColor: COLORS.card, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 1 },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },

  section: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.primary, marginBottom: 15 },
  
  card: { backgroundColor: COLORS.card, padding: 18, borderRadius: 12, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.primary },
  
  input: { backgroundColor: COLORS.inputBg, color: COLORS.text, padding: 14, borderRadius: 10, fontSize: 15, borderWidth: 1, borderColor: COLORS.cardBorder },
  primaryBtn: { backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 10, marginBottom: 15 },
  primaryBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  
  linkText: { color: COLORS.textSecondary, textAlign: 'center', marginTop: 5 },
  linkBold: { color: COLORS.primary, fontWeight: 'bold' },
});
