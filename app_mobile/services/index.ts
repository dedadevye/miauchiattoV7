export { api, buildImageUrl } from './api';
export {
  login,
  logout,
  isAdmin,
  isAuthenticated,
  getUsuario,
  getToken,
} from './auth';
export type { Usuario } from './auth';
export {
  listarProdutos,
  buscarProduto,
  criarProduto,
  atualizarProduto,
  excluirProduto,
} from './produtos';
export {
  listarGatos,
  buscarGato,
  contarGatosAdotados,
  criarGato,
  atualizarGato,
  excluirGato,
} from './gatos';
export {
  getToken as getStoredToken,
  setToken,
  removeToken,
  getUsuario as getStoredUsuario,
  setUsuario,
  removeUsuario,
  getThemePreference,
  setThemePreference,
  clearSession,
} from './storage';
