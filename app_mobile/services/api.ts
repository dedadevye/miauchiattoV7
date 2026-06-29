import axios from 'axios';

import { API_URL } from '@/constants/api';

import { clearSession, getToken } from './storage';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000, // evita telas travadas pra sempre (ex: botão "Entrando...") se a API não responder
  headers: {
    'Content-Type': 'application/json',
  },
});

// Permite que o AuthContext seja avisado e atualize a UI imediatamente
// quando o token expira/é invalidado (em vez de só limpar o storage).
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

api.interceptors.request.use(async (config) => {
  const token = await getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Se o token expirou ou foi invalidado pelo backend, limpa a sessão local
// em vez de continuar reenviando um token morto em toda requisição.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      await clearSession();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

/** Monta URL absoluta para imagens servidas pelo backend (/uploads/...). */
export function buildImageUrl(path?: string | null): string {
  if (!path) {
    // Sem foto cadastrada no backend — retorna vazio em vez de quebrar o
    // <Image>. O componente que chama isso deve tratar string vazia como
    // "sem imagem" (placeholder visual).
    return '';
  }

  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('file://')) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${normalizedPath}`;
}
