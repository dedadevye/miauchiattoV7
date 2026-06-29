/**
 * URL base da API Flask.
 * Configure via EXPO_PUBLIC_API_URL no arquivo .env (copie de .env.example).
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';
