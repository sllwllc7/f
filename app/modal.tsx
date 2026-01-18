import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bu modal oynasi</Text>
      
      {/* Link komponenti uchun href string bo'lishi kerak */}
      <Link href="/" style={styles.link}>
        <Text style={styles.linkText}>Bosh sahifaga qaytish</Text>
      </Link>
    </View>
  );
}

// Mana bu qism sizda tushib qolgan:
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 14,
    color: '#2e78b7',
  },
});