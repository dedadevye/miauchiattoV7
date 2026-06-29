export type UserRole = 'ADMIN' | 'USER';

export type Usuario = {
  id: number;
  email: string;
  role: UserRole;
};

export type LoginResponse = {
  token: string;
  usuario: Usuario;
};

export type LoginCredentials = {
  email: string;
  senha: string;
};
