import apiClient from './appi/client';

export const authAPI = {
  // Send OTP
  sendOTP: async (phone: string) => {
    const response = await apiClient.post('/auth/send-otp', { phone });
    return response.data;
  },

  // Verify OTP
  verifyOTP: async (phone: string, otp: string) => {
    const response = await apiClient.post('/auth/verify-otp', { phone, otp });
    return response.data;
  },

  // Get current user
  getMe: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};