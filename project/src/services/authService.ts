import { LoginCredentials, AuthResponse, User, TokenValidationResponse } from '../types';

// Simulación de base de datos de usuarios
const mockUsers: User[] = [
  { id: 1, username: 'admin', email: 'admin@example.com', createdAt: '2024-01-15' },
  { id: 2, username: 'usuario1', email: 'user1@example.com', createdAt: '2024-02-10' },
  { id: 3, username: 'maria_lopez', email: 'maria@example.com', createdAt: '2024-02-15' },
  { id: 4, username: 'carlos_dev', email: 'carlos@example.com', createdAt: '2024-03-01' },
  { id: 5, username: 'ana_admin', email: 'ana@example.com', createdAt: '2024-03-05' }
];

// Credenciales válidas para el demo
const validCredentials = [
  { username: 'admin', password: '123456' },
  { username: 'usuario1', password: 'password' },
  { username: 'demo', password: 'demo123' }
];

// Simular delay de red
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Función para generar un token JWT simulado
const generateToken = (user: User): string => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ 
    id: user.id, 
    username: user.username,
    exp: Date.now() + (2 * 60 * 1000) // Token expira en 2 minutos para demo
  }));
  const signature = btoa('simulatedSignature');
  return `${header}.${payload}.${signature}`;
};

// Función para validar credenciales
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  await delay(800); // Simular latencia de red

  const validUser = validCredentials.find(
    cred => cred.username === credentials.username && cred.password === credentials.password
  );

  if (!validUser) {
    return {
      success: false,
      message: 'Credenciales inválidas',
      token: '',
      user: {} as User
    };
  }

  const user = mockUsers.find(u => u.username === credentials.username) || mockUsers[0];
  const token = generateToken(user);

  return {
    success: true,
    message: 'Login exitoso',
    token,
    user
  };
};

// Función para obtener todos los usuarios
export const getUsers = async (): Promise<User[]> => {
  await delay(500);
  return mockUsers;
};

// Función para validar token
export const validateToken = async (token: string): Promise<TokenValidationResponse> => {
  await delay(300);

  if (!token) {
    return {
      valid: false,
      message: 'Token no proporcionado',
      status: 401
    };
  }

  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return {
        valid: false,
        message: 'Formato de token inválido',
        status: 401
      };
    }

    const payload = JSON.parse(atob(parts[1]));
    const now = Date.now();

    if (payload.exp < now) {
      return {
        valid: false,
        message: 'Token expirado',
        status: 401
      };
    }

    return {
      valid: true,
      message: 'Token válido',
      status: 200
    };
  } catch (error) {
    return {
      valid: false,
      message: 'Token malformado',
      status: 401
    };
  }
};

// Función para logout
export const logout = async (): Promise<void> => {
  await delay(200);
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};