import apiClient from './apiClient';
import type { LoginRequest, LoginResponse, User } from '../../types/pos.types';
import { mockUsers, mockCredentials } from '../mock/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// ==================== MOCK SERVICE ====================
const mockAuthService = {
  login: async (usuario: string, password: string): Promise<LoginResponse> => {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 800));

    const user = mockUsers.find(u => u.usuario === usuario);
    
    if (!user || mockCredentials[usuario] !== password) {
      return {
        status: 'error',
        message: 'Usuario o contraseña incorrectos',
      };
    }

    const token = `mock_token_${Date.now()}_${usuario}`;
    
    return {
      status: 'success',
      data: {
        token,
        usuario: { ...user, token },
      },
    };
  },
};

// ==================== REAL SERVICE ====================
const realAuthService = {
  login: async (usuario: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', {
      usuario,
      password,
    });
    return response.data;
  },
};

// ==================== PUBLIC API ====================
export const login = async (usuario: string, password: string): Promise<LoginResponse> => {
  if (USE_MOCK) {
    return mockAuthService.login(usuario, password);
  }
  return realAuthService.login(usuario, password);
};

export const logout = (): void => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_data');
};

export const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

export const getUser = (): User | null => {
  const userData = localStorage.getItem('user_data');
  return userData ? JSON.parse(userData) : null;
};

export const setAuthData = (token: string, user: User): void => {
  localStorage.setItem('auth_token', token);
  localStorage.setItem('user_data', JSON.stringify(user));
};

export const isAuthenticated = (): boolean => {
  return !!getToken();
};

export const isCajero = (): boolean => {
  const user = getUser();
  return user?.rol === 'CAJERO';
};
