import api from './api';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5001/api';

export const authService = {
  signUp: async (username: string, password: string, email: string, firstName: string, lastName: string) => {
    const res = await api.post('/auth/signup', { username, password, email, firstName, lastName });
    return res.data;
  },

  signIn: async (username: string, password: string) => {
    const res = await axios.post(`${BASE_URL}/auth/signin`, { username, password }, { withCredentials: true });
    const { accessToken } = res.data;
    await SecureStore.setItemAsync('accessToken', accessToken);
    return res.data;
  },

  signOut: async () => {
    await api.post('/auth/signout');
    await SecureStore.deleteItemAsync('accessToken');
  },

  fetchMe: async () => {
    const res = await api.get('/users/me');
    return res.data.user;
  },

  refresh: async () => {
    const res = await axios.post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true });
    const { accessToken } = res.data;
    await SecureStore.setItemAsync('accessToken', accessToken);
    return accessToken;
  },
};
