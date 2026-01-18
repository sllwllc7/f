import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Backend URL - o'zgartiring agar kerak bo'lsa
const API_URL = 'http://192.168.136.1:5000/api'; // Bu yerga kompyuter IP manzilini qo'ying

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - har requestga token qo'shish
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - xatolarni handle qilish
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token muddati tugagan
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
      // Login screenga qaytarish
    }
    return Promise.reject(error);
  }
);

export default apiClient;