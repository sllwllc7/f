import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function OTPScreen({ route, navigation }: any) {
  const { phone } = route.params;
  const [otp, setOTP] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleVerifyOTP = async () => {
    if (otp.length !== 5) {
      Alert.alert('Xato', 'OTP kod 5 raqamdan iborat');
      return;
    }

    setLoading(true);
    try {
      await login(phone, otp);
      // AuthContext avtomatik ravishda Home screenga olib boradi
    } catch (error: any) {
      Alert.alert('Xato', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tasdiqlash kodi</Text>
        <Text style={styles.subtitle}>
          +998{phone} raqamiga yuborilgan kodni kiriting
        </Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.otpInput}
          placeholder="• • • • •"
          keyboardType="number-pad"
          value={otp}
          onChangeText={setOTP}
          maxLength={5}
          textAlign="center"
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleVerifyOTP}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Tasdiqlash</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.resendButton}>
          <Text style={styles.resendText}>Kodni qayta yuborish</Text>
        </TouchableOpacity>

        <Text style={styles.testHint}>
          Test uchun: 55555
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingTop: 100,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  form: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  otpInput: {
    height: 70,
    fontSize: 32,
    fontWeight: 'bold',
    borderWidth: 2,
    borderColor: '#FFD700',
    borderRadius: 12,
    backgroundColor: '#f9f9f9',
    letterSpacing: 16,
  },
  button: {
    backgroundColor: '#FFD700',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  resendButton: {
    marginTop: 16,
    alignItems: 'center',
    padding: 12,
  },
  resendText: {
    fontSize: 16,
    color: '#FFD700',
    fontWeight: '600',
  },
  testHint: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 24,
  },
});