import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { ThemeMode } from '@/constants/theme';
import type { Usuario } from '@/types';

const STORAGE_KEYS = {
  usuario: 'usuario',
  theme: 'theme',
} as const;

const SECURE_KEYS = {
  token: 'token',
} as const;

// expo-secure-store não tem implementação nativa na Web (o módulo nativo
// vira um objeto vazio nesse ambiente e quebra o app). Por isso, no Web,
// usamos AsyncStorage (localStorage) como alternativa para o token.
const isWeb = Platform.OS === 'web';

export async function getToken(): Promise<string | null> {
  if (isWeb) return AsyncStorage.getItem(SECURE_KEYS.token);
  return SecureStore.getItemAsync(SECURE_KEYS.token);
}

export async function setToken(token: string): Promise<void> {
  if (isWeb) {
    await AsyncStorage.setItem(SECURE_KEYS.token, token);
    return;
  }
  await SecureStore.setItemAsync(SECURE_KEYS.token, token);
}

export async function removeToken(): Promise<void> {
  if (isWeb) {
    await AsyncStorage.removeItem(SECURE_KEYS.token);
    return;
  }
  await SecureStore.deleteItemAsync(SECURE_KEYS.token);
}

export async function getUsuario(): Promise<Usuario | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.usuario);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as Usuario;
  } catch {
    return null;
  }
}

export async function setUsuario(usuario: Usuario): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.usuario, JSON.stringify(usuario));
}

export async function removeUsuario(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.usuario);
}

export async function getThemePreference(): Promise<ThemeMode> {
  const theme = await AsyncStorage.getItem(STORAGE_KEYS.theme);
  return theme === 'dark' ? 'dark' : 'light';
}

export async function setThemePreference(theme: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.theme, theme);
}

export async function clearSession(): Promise<void> {
  await Promise.all([removeToken(), removeUsuario()]);
}
