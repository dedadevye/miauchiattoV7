/**
 * Serviço de autenticação.
 * Migrado de web_legado/frontend/src/services/auth.js + lógica de Login.jsx
 */
import type { LoginCredentials, LoginResponse, Usuario } from '@/types';

import { api } from './api';
import {
  clearSession,
  getToken,
  getUsuario,
  setToken,
  setUsuario,
} from './storage';

export async function isAuthenticated(): Promise<boolean> {
  const token = await getToken();
  return !!token;
}

export async function isAdmin(): Promise<boolean> {
  const usuario = await getUsuario();
  return usuario?.role === 'ADMIN';
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/login', credentials);

  await setToken(data.token);
  await setUsuario(data.usuario);

  return data;
}

export async function logout(): Promise<void> {
  await clearSession();
}

export { getUsuario, getToken };

export type { Usuario };
