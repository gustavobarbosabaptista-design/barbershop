import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Troque pelo IP da sua máquina ao testar no dispositivo físico
// Emulador Android: http://10.0.2.2:3000/api
// Emulador iOS / Expo Go: http://localhost:3000/api
const BASE_URL = 'http://10.0.2.2:3000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
